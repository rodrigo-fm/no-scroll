import {LOAD_NEXT_PAGE_REDDIT_EVENT} from "./events";
import {getPageKey} from "./pagination_url";

const BUTTON_ID = "show-more-posts--button"
const LOADER_SELECTOR = 'faceplate-partial[slot="load-after"]'
const POST_SELECTOR = "article[data-post-id]"
// Reddit temporarily swaps offscreen feed items for these and later restores the same elements.
const PLACEHOLDER_SELECTOR = ".virtualized-placeholder"

const CARD_POSTS_PER_CLICK = 8
const COMPACT_POSTS_PER_CLICK = 20

interface NextPage {
    loader: HTMLElement
    key: string
}

interface FeedState {
    shownPosts: Set<Element>
    shownPostsLimit: number
    heldItems: Array<{ item: Element; parent: Element }>
    requestedPageKey: string | null
}

export class RedditPaginationHandler {
    static #instance: RedditPaginationHandler;

    private readonly button: HTMLButtonElement
    private readonly feedStates = new WeakMap<Element, FeedState>()

    private constructor() {
        this.button = document.createElement("button")
        this.button.style.background = "#FF5700"
        this.button.style.color = "#ffffff"
        this.button.style.border = "none"
        this.button.style.borderRadius = "5px"
        this.button.style.fontWeight = "700"
        this.button.style.cursor = "pointer"
        this.button.style.height = "54px"
        this.button.style.margin = "12px"
        this.button.id = BUTTON_ID
        this.button.textContent = makeButtonText()

        this.button.addEventListener("click", this.showMorePosts)
    }

    public static get instance(): RedditPaginationHandler {
        if (!RedditPaginationHandler.#instance) RedditPaginationHandler.#instance = new RedditPaginationHandler();
        return RedditPaginationHandler.#instance;
    }

    sync = (): void => {
        const feed = this.findFeed()
        if (feed === null) {
            this.button.remove()
            return
        }

        const state = this.getFeedState(feed)
        this.holdExtraPosts(feed, state)

        const nextPage = findNextPage(feed)
        const canLoadPage = nextPage !== null && nextPage.key !== state.requestedPageKey
        if (!canLoadPage && state.heldItems.length === 0) {
            this.button.remove()
            return
        }

        if (nextPage === null) {
            if (feed.lastElementChild !== this.button) feed.append(this.button)
            return
        }

        nextPage.loader.style.display = "none"
        if (nextPage.loader.nextElementSibling !== this.button) nextPage.loader.after(this.button)
    }

    private showMorePosts = (): void => {
        const feed = this.findFeed()
        if (feed === null) return

        const state = this.getFeedState(feed)
        state.shownPostsLimit = state.shownPosts.size + getPostsPerClick(feed)
        this.releaseHeldPosts(feed, state)
        if (state.shownPosts.size < state.shownPostsLimit) this.loadNextPage(feed, state)
        this.sync()
    }

    private loadNextPage(feed: Element, state: FeedState): void {
        const nextPage = findNextPage(feed)
        if (nextPage === null) return

        state.requestedPageKey = nextPage.key
        window.dispatchEvent(new CustomEvent(LOAD_NEXT_PAGE_REDDIT_EVENT, { detail: nextPage.key }))
        // Reddit requests the next page when its loader becomes visible.
        nextPage.loader.style.display = ""
    }

    private findFeed(): Element | null {
        for (const feed of document.querySelectorAll("shreddit-feed")) {
            if (this.feedStates.has(feed) || findNextPage(feed) !== null) return feed
        }
        return null
    }

    private getFeedState(feed: Element): FeedState {
        const state = this.feedStates.get(feed)
        const posts = [...feed.querySelectorAll(POST_SELECTOR)]

        // Refreshing a feed replaces all of its posts at once, but keeps the feed element.
        const isSameContent = posts.length === 0
            || feed.querySelector(PLACEHOLDER_SELECTOR) !== null
            || posts.some((post) => state?.shownPosts.has(post))
        if (state && isSameContent) return state

        const newState: FeedState = {
            shownPosts: new Set(),
            shownPostsLimit: getPostsPerClick(feed),
            heldItems: [],
            requestedPageKey: null,
        }
        this.feedStates.set(feed, newState)
        return newState
    }

    // Extra posts are detached instead of hidden, otherwise Reddit would measure them as empty placeholders.
    private holdExtraPosts(feed: Element, state: FeedState): void {
        for (const post of feed.querySelectorAll(POST_SELECTOR)) {
            if (state.shownPosts.has(post)) continue
            if (state.shownPosts.size < state.shownPostsLimit) {
                state.shownPosts.add(post)
                continue
            }

            for (const item of getItemsFrom(post, feed)) {
                if (item === this.button || item.matches(LOADER_SELECTOR)) continue
                state.heldItems.push({ item, parent: item.parentElement! })
                item.remove()
            }
            return
        }
    }

    private releaseHeldPosts(feed: Element, state: FeedState): void {
        const feedEnd = feed.querySelector(LOADER_SELECTOR) ?? this.button

        while (state.heldItems.length > 0) {
            const { item, parent } = state.heldItems[0]
            if (item.matches(POST_SELECTOR)) {
                if (state.shownPosts.size >= state.shownPostsLimit) return
                state.shownPosts.add(item)
            }

            state.heldItems.shift()
            if (parent === feed) feedEnd.before(item)
            else parent.append(item)
        }
    }
}

function findNextPage(feed: Element): NextPage | null {
    const loader = feed.querySelector<HTMLElement>(LOADER_SELECTOR)
    const key = getPageKey(loader?.getAttribute("src") ?? "")
    return loader !== null && key !== null ? { loader, key } : null
}

function getPostsPerClick(feed: Element): number {
    const viewType = feed.querySelector("shreddit-post")?.getAttribute("view-type")
    return viewType === "compactView" ? COMPACT_POSTS_PER_CLICK : CARD_POSTS_PER_CLICK
}

/** Returns the item and everything after it in the feed. Subreddits group their items in nested batches. */
function getItemsFrom(firstItem: Element, feed: Element): Element[] {
    const items = [firstItem]
    for (let current = firstItem; current !== feed; current = current.parentElement!) {
        for (let next = current.nextElementSibling; next !== null; next = next.nextElementSibling) items.push(next)
    }
    return items
}

export function makeButtonText(): string {
    const language = navigator.language?.toLowerCase().split("-")[0] ?? "pt"

    switch (language) {
        case "pt":
            return "Carregar mais postagens"
        case "es":
            return "Cargar más publicaciones"
        case "fr":
            return "Charger plus de publications"
        case "de":
            return "Weitere Beiträge laden"
        case "it":
            return "Carica altri post"
        default:
            return "Load more posts"
    }
}
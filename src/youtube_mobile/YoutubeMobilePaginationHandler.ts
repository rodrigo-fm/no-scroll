import {LOAD_NEXT_PAGE_YOUTUBE_MOBILE_EVENT} from "./events";
import {getPageKey} from "./pagination_url";
import {createLoadMorePostsButton } from "../shared/load_more_posts_button";

const LOADER_SELECTOR = 'faceplate-partial[slot="load-after"]'
const POST_SELECTOR = "article[data-post-id]"
const PLACEHOLDER_SELECTOR = ".virtualized-placeholder"

const POSTS_PER_CLICK = 10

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

export class YoutubeMobilePaginationHandler {
    static #instance: YoutubeMobilePaginationHandler;

    private readonly button: HTMLButtonElement
    private readonly feedStates = new WeakMap<Element, FeedState>()

    private constructor() {
        const background = "#FF0033"
        this.button = createLoadMorePostsButton(background)
        this.button.addEventListener("click", this.showMorePosts)
    }

    public static get instance(): YoutubeMobilePaginationHandler {
        if (!YoutubeMobilePaginationHandler.#instance) YoutubeMobilePaginationHandler.#instance = new YoutubeMobilePaginationHandler();
        return YoutubeMobilePaginationHandler.#instance;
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
        state.shownPostsLimit = state.shownPosts.size + POSTS_PER_CLICK
        this.releaseHeldPosts(feed, state)
        if (state.shownPosts.size < state.shownPostsLimit) this.loadNextPage(feed, state)
        this.sync()
    }

    private loadNextPage(feed: Element, state: FeedState): void {
        const nextPage = findNextPage(feed)
        if (nextPage === null) return

        state.requestedPageKey = nextPage.key
        window.dispatchEvent(new CustomEvent(LOAD_NEXT_PAGE_YOUTUBE_MOBILE_EVENT, {detail: nextPage.key}))
        // Reddit requests the next page when its loader becomes visible.
        nextPage.loader.style.display = ""
    }

    private findFeed(): Element | null {
        for (const feed of document.getElementsByClassName("rich-grid-renderer-contents")) {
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
            shownPostsLimit: POSTS_PER_CLICK,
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
                state.heldItems.push({item, parent: item.parentElement!})
                item.remove()
            }
            return
        }
    }

    private releaseHeldPosts(feed: Element, state: FeedState): void {
        const feedEnd = feed.querySelector(LOADER_SELECTOR) ?? this.button

        while (state.heldItems.length > 0) {
            const {item, parent} = state.heldItems[0]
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
    return loader !== null && key !== null ? {loader, key} : null
}

/** Returns the item and everything after it in the feed. Subreddits group their items in nested batches. */
function getItemsFrom(firstItem: Element, feed: Element): Element[] {
    const items = [firstItem]
    for (let current = firstItem; current !== feed; current = current.parentElement!) {
        for (let next = current.nextElementSibling; next !== null; next = next.nextElementSibling) items.push(next)
    }
    return items
}
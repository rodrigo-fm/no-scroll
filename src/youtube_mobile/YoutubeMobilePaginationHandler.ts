import {SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT} from "./events";
import {completeLastRow, findLoader, findPaginatedFeed, hasSingleColumn, makeHidePostsRule} from "./feed";
import {createLoadMorePostsButton} from "../shared/load_more_posts_button";

const SINGLE_COLUMN_POSTS_PER_CLICK = 9
const MULTI_COLUMN_POSTS_PER_CLICK = 18

export class YoutubeMobilePaginationHandler {
    static #instance: YoutubeMobilePaginationHandler;

    private readonly button: HTMLButtonElement
    // Extra posts are hidden by a stylesheet because YouTube reuses the post elements and overwrites their styles.
    private readonly hiddenPostsStyle = document.createElement("style")
    private feedPath = ""
    private postsCount = 0
    // Null until the first click, as the posts that come with the page are always shown.
    private postsLimit: number | null = null
    private isPaginationAllowed = false

    private constructor() {
        const background = "#FF0033"
        this.button = createLoadMorePostsButton(background)
        this.button.style.width = "calc(100% - 24px)"
        this.button.addEventListener("click", this.showMorePosts)
        document.head.append(this.hiddenPostsStyle)
    }

    public static get instance(): YoutubeMobilePaginationHandler {
        if (!YoutubeMobilePaginationHandler.#instance) YoutubeMobilePaginationHandler.#instance = new YoutubeMobilePaginationHandler();
        return YoutubeMobilePaginationHandler.#instance;
    }

    sync = (): void => {
        const feed = findPaginatedFeed()
        const loader = feed && findLoader(feed)
        if (!feed) {
            this.updatePostsCount(0)
            this.hideExtraPosts(false)
            this.setPaginationAllowed(false)
            this.button.remove()
            return
        }

        this.updatePostsCount(feed.childElementCount - (loader ? 1 : 0))
        if (this.postsLimit !== null) this.postsLimit = completeLastRow(feed, this.postsLimit)

        const postsLimit = this.postsLimit ?? this.postsCount
        const hasExtraPosts = this.postsCount > postsLimit
        const isLoading = loader !== null && this.postsCount < postsLimit
        this.hideExtraPosts(hasExtraPosts)
        this.setPaginationAllowed(isLoading)
        if (loader) loader.style.display = isLoading ? "" : "none"

        const canShowMorePosts = !isLoading && (loader !== null || hasExtraPosts)
        if (!canShowMorePosts) this.button.remove()
        else if (feed.nextElementSibling !== this.button) feed.after(this.button)
    }

    private showMorePosts = (): void => {
        const feed = findPaginatedFeed()
        if (feed === null) return

        const shownPostsCount = Math.min(this.postsCount, this.postsLimit ?? this.postsCount)
        this.postsLimit = shownPostsCount + getPostsPerClick(feed)
        this.sync()
    }

    private updatePostsCount(count: number): void {
        // Pagination only adds posts to the current page, so another path or fewer posts means that the feed was replaced.
        if (location.pathname !== this.feedPath || count < this.postsCount) this.postsLimit = null
        this.feedPath = location.pathname
        this.postsCount = count
    }

    private hideExtraPosts(hasExtraPosts: boolean): void {
        const rule = hasExtraPosts && this.postsLimit !== null ? makeHidePostsRule(this.postsLimit) : ""
        if (this.hiddenPostsStyle.textContent !== rule) this.hiddenPostsStyle.textContent = rule
    }

    private setPaginationAllowed(isAllowed: boolean): void {
        if (isAllowed === this.isPaginationAllowed) return
        this.isPaginationAllowed = isAllowed
        window.dispatchEvent(new CustomEvent(SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT, { detail: isAllowed }))
    }
}

function getPostsPerClick(feed: Element): number {
    return hasSingleColumn(feed) ? SINGLE_COLUMN_POSTS_PER_CLICK : MULTI_COLUMN_POSTS_PER_CLICK
}

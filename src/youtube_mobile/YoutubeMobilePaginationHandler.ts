import {SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT} from "./events";
import {findHomeFeed, findLoader} from "./home_feed";
import {createLoadMorePostsButton} from "../shared/load_more_posts_button";

// YouTube sends about 5 posts per page, so a click can load more than one page.
const POSTS_PER_CLICK = 9

export class YoutubeMobilePaginationHandler {
    static #instance: YoutubeMobilePaginationHandler;

    private readonly button: HTMLButtonElement
    private postsCount = 0
    private postsLimit = 0
    private isPaginationAllowed = false

    private constructor() {
        const background = "#FF0033"
        this.button = createLoadMorePostsButton(background)
        this.button.style.width = "calc(100% - 24px)"
        this.button.addEventListener("click", this.showMorePosts)
    }

    public static get instance(): YoutubeMobilePaginationHandler {
        if (!YoutubeMobilePaginationHandler.#instance) YoutubeMobilePaginationHandler.#instance = new YoutubeMobilePaginationHandler();
        return YoutubeMobilePaginationHandler.#instance;
    }

    sync = (): void => {
        const feed = findHomeFeed()
        const loader = feed && findLoader(feed)
        if (!feed || !loader) {
            this.updatePostsCount(0)
            this.setPaginationAllowed(false)
            this.button.remove()
            return
        }

        this.updatePostsCount(feed.childElementCount - 1)
        const isLoading = this.postsCount < this.postsLimit
        this.setPaginationAllowed(isLoading)
        loader.style.display = isLoading ? "" : "none"

        if (isLoading) this.button.remove()
        else if (feed.nextElementSibling !== this.button) feed.after(this.button)
    }

    private showMorePosts = (): void => {
        this.postsLimit = this.postsCount + POSTS_PER_CLICK
        this.sync()
    }

    private updatePostsCount(count: number): void {
        // Pagination only adds posts, so fewer posts means that the feed was replaced.
        if (count < this.postsCount) this.postsLimit = 0
        this.postsCount = count
    }

    private setPaginationAllowed(isAllowed: boolean): void {
        if (isAllowed === this.isPaginationAllowed) return
        this.isPaginationAllowed = isAllowed
        window.dispatchEvent(new CustomEvent(SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT, { detail: isAllowed }))
    }
}

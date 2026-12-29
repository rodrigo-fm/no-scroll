import {InstagramPosts} from "./InstagramPosts";
import {blockRequests} from "./main";
import {BUTTON_ID, createLoadMorePostsButton} from "../shared/load_more_posts_button";

export class InstagramPaginationHandler {
    static #instance: InstagramPaginationHandler;

    private readonly button: HTMLButtonElement
    isLoadingPosts: boolean = false

    private constructor() {
        const background = "linear-gradient(90deg, #feda75 0%, #fa7e1e 22%, #d62976 52%, #962fbf 75%, #4f5bd5 100%)"
        this.button = createLoadMorePostsButton(background)

        this.button.addEventListener("click", () => {
            this.isLoadingPosts = true
            this.removeButton()
            blockRequests(false)
        })
    }

    public static get instance(): InstagramPaginationHandler {
        if (!InstagramPaginationHandler.#instance) InstagramPaginationHandler.#instance = new InstagramPaginationHandler();
        return InstagramPaginationHandler.#instance;
    }

    removeButton = (): void => this.getButton()?.remove()

    getButton = (): HTMLElement | null => document.getElementById(BUTTON_ID)

    appendButtonAtEndOfFeed = () => {
        if (this.isLoadingPosts) return

        const lastPost = InstagramPosts.instance.getLastPost()

        if (lastPost === null) {
            this.removeButton()
            return
        }

        if (this.getButton()?.nextElementSibling === null) return

        this.removeButton()
        lastPost.after(this.button)
    }
}
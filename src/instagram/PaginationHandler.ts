import {InstagramPosts} from "./DTO/InstagramPosts";

const MAX_INSTAGRAM_POSTS_PER_PAGE = 5

export class PaginationHandler {
    static #instance: PaginationHandler;

    button?: HTMLElement = undefined
    maxAllowedPosts = MAX_INSTAGRAM_POSTS_PER_PAGE

    private constructor() {

    }

    public static get instance(): PaginationHandler {
        if (!PaginationHandler.#instance) PaginationHandler.#instance = new PaginationHandler();
        return PaginationHandler.#instance;
    }

    appendButtonAtEndOfFeed = () => {
        if (this.button != undefined) return

        const article = InstagramPosts.instance.getById(this.maxAllowedPosts)?.element

        if (article === undefined) return

        const button = document.createElement("button")
        button.id = "show-more-posts--button"
        button.textContent = "Carregar mais postagens"
        button.addEventListener("click", () => {
            this.maxAllowedPosts += MAX_INSTAGRAM_POSTS_PER_PAGE
            InstagramPosts.instance.updatePostsVisibility()
            this.button?.remove()
            this.button = undefined
        })
        button.style.marginTop = '12px'

        this.button = button
        article.after(button)
    }
}
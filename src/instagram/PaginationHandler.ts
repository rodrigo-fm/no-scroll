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

    removeButton = () => {
        this.button?.remove()
        this.button = undefined
    }

    appendButtonAtEndOfFeed = () => {
        const id = InstagramPosts.instance.currentButtonUrl

        if (id === undefined) {
            this.removeButton()
            return
        }

        const article = document.getElementById(id)

        if (article === null) return

        this.removeButton()

        const button = document.createElement("button")
        button.id = "show-more-posts--button"
        button.textContent = "Carregar mais postagens"

        button.style.background = "linear-gradient(90deg, #feda75 0%, #fa7e1e 22%, #d62976 52%, #962fbf 75%, #4f5bd5 100%)"
        button.style.color = "#ffffff"
        button.style.border = "none"
        button.style.borderRadius = "999px"
        button.style.fontWeight = "700"
        button.style.cursor = "pointer"
        button.style.boxShadow = "0 8px 20px rgba(150, 47, 191, 0.25)"
        button.style.height = "65px"
        button.style.marginTop = "12px"

        button.addEventListener("click", () => {
            InstagramPosts.instance.currentButtonUrl = undefined
            this.maxAllowedPosts += MAX_INSTAGRAM_POSTS_PER_PAGE
            InstagramPosts.instance.addPosts()
            this.removeButton()
        })

        this.button = button
        article.after(button)
    }
}
import {InstagramPosts} from "./DTO/InstagramPosts";
import {blockRequests} from "./main";

const BUTTON_ID = "show-more-posts--button"

export class PaginationHandler {
    static #instance: PaginationHandler;

    private constructor() {

    }

    public static get instance(): PaginationHandler {
        if (!PaginationHandler.#instance) PaginationHandler.#instance = new PaginationHandler();
        return PaginationHandler.#instance;
    }

    removeButton = () => {
        this.getButton()?.remove()
    }

    getButton = (): HTMLElement | null => document.getElementById(BUTTON_ID)

    appendButtonAtEndOfFeed = () => {
        const id = InstagramPosts.instance.getLastPostURL()
        const article = document.getElementById(id)

        if (article === null) {
            this.removeButton()
            return
        }

        if (this.getButton()?.nextElementSibling === null) return

        this.removeButton()

        const button = document.createElement("button")
        button.id = BUTTON_ID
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
            this.removeButton()
            blockRequests(false)
        })

        article.after(button)
    }
}
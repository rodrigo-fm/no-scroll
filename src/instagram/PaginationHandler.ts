import {InstagramPosts} from "./DTO/InstagramPosts";
import {blockRequests} from "./main";
import {isMobileDevice} from "./utils/device_type_utils";

const BUTTON_ID = "show-more-posts--button"

export class PaginationHandler {
    static #instance: PaginationHandler;

    private readonly button: HTMLButtonElement
    isLoadingPosts: boolean = false
    isMobileDevice: boolean = false

    private constructor() {
        this.isMobileDevice = isMobileDevice()

        this.button = document.createElement("button")
        this.button.style.background = "linear-gradient(90deg, #feda75 0%, #fa7e1e 22%, #d62976 52%, #962fbf 75%, #4f5bd5 100%)"
        this.button.style.color = "#ffffff"
        this.button.style.border = "none"
        this.button.style.borderRadius = "999px"
        this.button.style.fontWeight = "700"
        this.button.style.cursor = "pointer"
        this.button.style.boxShadow = "0 8px 20px rgba(150, 47, 191, 0.25)"
        this.button.style.height = "65px"
        this.button.style.margin = "12px"
        this.button.id = BUTTON_ID
        this.button.textContent = makeButtonText()

        this.button.addEventListener("click", () => {
            this.isLoadingPosts = true
            this.removeButton()
            blockRequests(false)
        })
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
        if (this.isLoadingPosts) return
        const id = InstagramPosts.instance.getLastPostURL()
        const article = document.getElementById(id)

        if (article === null) {
            this.removeButton()
            return
        }

        if (this.getButton()?.nextElementSibling === null) return

        this.removeButton()
        article.after(this.button)
    }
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
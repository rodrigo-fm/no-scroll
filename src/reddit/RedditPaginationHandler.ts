import {blockRequests} from "../instagram/main";

const BUTTON_ID = "show-more-posts--button"

export class RedditPaginationHandler {
    static #instance: RedditPaginationHandler;

    private readonly button: HTMLButtonElement
    isLoadingPosts: boolean = false

    private constructor() {
        this.button = document.createElement("button")
        this.button.style.background = "orange"
        this.button.style.color = "#ffffff"
        this.button.style.border = "none"
        this.button.style.borderRadius = "5px"
        this.button.style.fontWeight = "700"
        this.button.style.cursor = "pointer"
        this.button.style.boxShadow = "0 8px 20px rgba(150, 47, 191, 0.25)"
        this.button.style.height = "54px"
        this.button.style.margin = "12px"
        this.button.id = BUTTON_ID
        this.button.textContent = makeButtonText()

        this.button.addEventListener("click", () => {
            this.isLoadingPosts = true
            this.removeButton()
            blockRequests(false)
        })
    }

    public static get instance(): RedditPaginationHandler {
        if (!RedditPaginationHandler.#instance) RedditPaginationHandler.#instance = new RedditPaginationHandler();
        return RedditPaginationHandler.#instance;
    }

    removeButton = (): void => this.getButton()?.remove()

    getButton = (): HTMLElement | null => document.getElementById(BUTTON_ID)

    appendButtonAtEndOfFeed = () => {
        if (this.isLoadingPosts) return

        const loader = document.getElementById('feed-next-page-partial')

        if (loader === null) {
            this.removeButton()
            return
        }

        this.removeButton()
        loader.after(this.button)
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
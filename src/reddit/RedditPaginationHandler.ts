import {LOAD_NEXT_PAGE_REDDIT_EVENT} from "./events";
import {getPageKey} from "./pagination_url";

const BUTTON_ID = "show-more-posts--button"
const LOADER_SELECTOR = 'shreddit-feed > faceplate-partial[slot="load-after"]'

interface NextPage {
    loader: HTMLElement
    key: string
}

export class RedditPaginationHandler {
    static #instance: RedditPaginationHandler;

    private readonly button: HTMLButtonElement
    private requestedPageKey: string | null = null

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

        this.button.addEventListener("click", this.loadNextPage)
    }

    public static get instance(): RedditPaginationHandler {
        if (!RedditPaginationHandler.#instance) RedditPaginationHandler.#instance = new RedditPaginationHandler();
        return RedditPaginationHandler.#instance;
    }

    sync = (): void => {
        const nextPage = findNextPage()

        if (nextPage === null || nextPage.key === this.requestedPageKey) {
            this.button.remove()
            return
        }

        nextPage.loader.style.display = "none"
        if (nextPage.loader.nextElementSibling !== this.button) nextPage.loader.after(this.button)
    }

    private loadNextPage = (): void => {
        const nextPage = findNextPage()
        if (nextPage === null) return

        this.requestedPageKey = nextPage.key
        this.button.remove()
        window.dispatchEvent(new CustomEvent(LOAD_NEXT_PAGE_REDDIT_EVENT, { detail: nextPage.key }))
        // Reddit requests the next page when its loader becomes visible.
        nextPage.loader.style.display = ""
    }
}

function findNextPage(): NextPage | null {
    for (const loader of document.querySelectorAll<HTMLElement>(LOADER_SELECTOR)) {
        const key = getPageKey(loader.getAttribute("src") ?? "")
        if (key !== null) return { loader, key }
    }
    return null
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
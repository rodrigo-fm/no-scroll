export const BUTTON_ID = "show-more-posts--button"

export function createLoadMorePostsButton(
    background: string
): HTMLButtonElement {
    const button = document.createElement("button")
    button.style.background = background
    button.style.color = "#ffffff"
    button.style.border = "none"
    button.style.borderRadius = "5px"
    button.style.fontWeight = "700"
    button.style.cursor = "pointer"
    button.style.height = "54px"
    button.style.margin = "12px"
    button.id = BUTTON_ID
    button.textContent = makeButtonText()

    return button
}

function makeButtonText(): string {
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
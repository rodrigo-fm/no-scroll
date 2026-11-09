import {INSTAGRAM_POSTS_PER_PAGE, state} from "./constants";

let fixedButton: HTMLButtonElement | null = null;

export function appendInstagramButton(): void {
    if (fixedButton) return;

    const article = document.getElementById('')
    fixedButton = document.createElement("button");
    fixedButton.textContent = "Click";
    fixedButton.addEventListener("click", () => {
        console.log("Hello world");
        state.maxPostsAllowed += INSTAGRAM_POSTS_PER_PAGE
        removeInstagramButton()
    });

    Object.assign(fixedButton.style, {
        position: "fixed",
        left: "50%",
        bottom: "16px",
        transform: "translateX(-50%)",
        width: "65px",
        boxSizing: "border-box",
        zIndex: "9999",
    } satisfies Partial<CSSStyleDeclaration>);

    document.body.appendChild(fixedButton);
}

export function removeInstagramButton(): void {
    if (!fixedButton) return;

    fixedButton.remove();
    fixedButton = null;
}
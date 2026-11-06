import {POSTS_PER_PAGE, state} from "./constants";

let fixedButton: HTMLButtonElement | null = null;

export function appendButton(): void {
    if (fixedButton) return;

    fixedButton = document.createElement("button");
    fixedButton.textContent = "Click";
    fixedButton.addEventListener("click", () => {
        console.log("Hello world");
        state.maxPostsAllowed += POSTS_PER_PAGE
        removeButton()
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

export function removeButton(): void {
    if (!fixedButton) return;

    fixedButton.remove();
    fixedButton = null;
}
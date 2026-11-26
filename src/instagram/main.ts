import {InstagramPosts} from "./DTO/InstagramPosts";
import {PaginationHandler} from "./PaginationHandler";

function hasNewPosts(mutations: MutationRecord[]): boolean {
    if (document.querySelector('div:has(> article)') === null) return false
    for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;

            const element = node as Element;
            if (element.tagName === 'ARTICLE') {
                return true
            }
        }
    }
    return false
}

const postsObserver = new MutationObserver((mutations: MutationRecord[]) => {
    if (window.location.href !== "https://www.instagram.com/") {
        console.log("returning")
        return
    }
    if (hasNewPosts(mutations)) {
        blockRequests(true)
        InstagramPosts.instance.addPosts()
        PaginationHandler.instance.appendButtonAtEndOfFeed()
    }
});

postsObserver.observe(document.body, { subtree: true, childList: true})

export function blockRequests(value: boolean): void {
    const loader = document.querySelector('[data-visualcompletion="loading-state"]')?.parentElement
    loader.style.display = value ? 'none' : 'block'
    browser.runtime.sendMessage({ type: "setShouldCancel", value });
}

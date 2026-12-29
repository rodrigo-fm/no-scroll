import {InstagramPaginationHandler} from "./InstagramPaginationHandler";
import {SET_SHOULD_CANCEL_EVENT} from "./events";
import {InstagramPosts} from "./InstagramPosts";

let isObservingFeed = false

function hasNewPosts(mutations: MutationRecord[]): boolean {
    for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;
            if ((node as Element).tagName === 'ARTICLE') return true
        }
    }
    return false
}

const feedObserver = new MutationObserver((mutations: MutationRecord[]) => {
    if (hasNewPosts(mutations)) {
        blockRequests(true)
        InstagramPaginationHandler.instance.isLoadingPosts = false
        InstagramPaginationHandler.instance.appendButtonAtEndOfFeed()
    }
})

const mainObserver = new MutationObserver(() => {
    if (window.location.href.split("?")[0] !== "https://www.instagram.com/") {
        isObservingFeed = false
        feedObserver.disconnect()
        return
    }

    if (isObservingFeed) return

    const feed = document.querySelector('div:has(> article)')
    if (feed != null) {
        isObservingFeed = true
        InstagramPosts.instance.feed = feed
        feedObserver.observe(feed, { childList: true, subtree: true })
    }
});

mainObserver.observe(document.body, { subtree: true, childList: true})

export function blockRequests(value: boolean): void {
    const loader = document.querySelector('[data-visualcompletion="loading-state"]')?.parentElement
    loader.style.display = value ? 'none' : 'block'
    window.dispatchEvent(new CustomEvent(SET_SHOULD_CANCEL_EVENT, { detail: value }));
}

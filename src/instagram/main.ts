import {InstagramPosts} from "./DTO/InstagramPosts";
import {PaginationHandler} from "./PaginationHandler";
import {SET_SHOULD_CANCEL_EVENT} from "./events";

let feed: Element | null = null
let isObservingFeed: boolean = false

/**
 * TODO: add flag to prevent button appending when the page is loading more posts
 *  appended button now doesn't make the articles disappear from the div. I have to manually remove the button on scroll up
 */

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
        InstagramPosts.instance.addPosts()
        PaginationHandler.instance.appendButtonAtEndOfFeed()
    }
})

const mainObserver = new MutationObserver(() => {
    if (window.location.href !== "https://www.instagram.com/") {
        isObservingFeed = false
        feedObserver.disconnect()
        return
    }

    feed = document.querySelector('div:has(> article)')
    if (feed != null && !isObservingFeed) {
        isObservingFeed = true
        feedObserver.observe(feed, { childList: true, subtree: true })
    }
});

mainObserver.observe(document.body, { subtree: true, childList: true})

export function blockRequests(value: boolean): void {
    const loader = document.querySelector('[data-visualcompletion="loading-state"]')?.parentElement
    loader.style.display = value ? 'none' : 'block'
    window.dispatchEvent(new CustomEvent(SET_SHOULD_CANCEL_EVENT, { detail: value }));
}

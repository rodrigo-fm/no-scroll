import {SET_SHOULD_CANCEL_REDDIT_EVENT} from "./events";
import {RedditPaginationHandler} from "./RedditPaginationHandler";

let isObserving = false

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
        blockRedditRequests(true)
        RedditPaginationHandler.instance.isLoadingPosts = false
        RedditPaginationHandler.instance.appendButtonAtEndOfFeed()
    }
})

const mainObserver = new MutationObserver(() => {
    if (window.location.href.split("?")[0] !== "https://www.reddit.com/") {
        feedObserver.disconnect()
        isObserving = false
        return
    }

    if (isObserving) return

    const feeds = document.getElementsByTagName('shreddit-feed')
    if (feeds.length > 0) {
        isObserving = true
        feedObserver.observe(feeds[0], { childList: true, subtree: true })
    }
});

mainObserver.observe(document.body, { subtree: true, childList: true})

export function blockRedditRequests(value: boolean): void {
    const loader = document.getElementById('feed-next-page-partial')
    loader.style.display = value ? 'none' : 'block'
    window.dispatchEvent(new CustomEvent(SET_SHOULD_CANCEL_REDDIT_EVENT, { detail: value }));
}

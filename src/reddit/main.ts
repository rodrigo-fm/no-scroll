import {SET_SHOULD_CANCEL_REDDIT_EVENT} from "./events";
import {RedditPaginationHandler} from "./RedditPaginationHandler";

let isObserving = false
let currentUrl = ""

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
    console.log(`has new posts: ${hasNewPosts(mutations)}`);
    if (hasNewPosts(mutations)) {
        blockRedditRequests(true)
        RedditPaginationHandler.instance.isLoadingPosts = false
        RedditPaginationHandler.instance.appendButtonAtEndOfFeed()
    }
})

function paginateMainFeed() {
    console.log("paginate main feed")
    if (!isObserving) feedObserver.disconnect()
    const feeds = document.getElementsByTagName('shreddit-feed')
    if (feeds.length > 0) {
        isObserving = true
        feedObserver.observe(feeds[0], { childList: true, subtree: true })
    }
}

function paginateSubreddit() {
    console.log("paginate subreddit called")
}

const mainObserver = new MutationObserver(() => {
    const url = window.location.href.split("?")[0]
    if (!isValidUrl(url)) {
        console.log("invalid url")
        feedObserver.disconnect()
        isObserving = false
        return
    }

    if (currentUrl != url) {
        console.log("update current url")
        feedObserver.disconnect()
        isObserving = false
        currentUrl = url
    }

    if (isObserving) return

    if (url === "https://www.reddit.com/") paginateMainFeed()
    else if (isSubreddit(url)) paginateSubreddit()
});

mainObserver.observe(document.body, { subtree: true, childList: true})

function isValidUrl(url: string) {
    const redditUrlRegex = /^https:\/\/www\.reddit\.com\/(?:r\/[A-Za-z0-9_]{3,21}(?:\/(?:(?:hot|new|top|rising|controversial|best)\/?)?)?)?$/;
    return redditUrlRegex.test(url)
}

function isSubreddit(url: string) {
    const redditUrlRegex = /^(?:https:\/\/)?www\.reddit\.com\/r\/[A-Za-z0-9_]{3,21}\/(?:(?:hot|new|top|rising|controversial|best)\/?)?$/;
    return redditUrlRegex.test(url)
}

export function blockRedditRequests(value: boolean): void {
    // const loader = document.getElementById('feed-next-page-partial')
    // loader.style.display = value ? 'none' : 'block'
    window.dispatchEvent(new CustomEvent(SET_SHOULD_CANCEL_REDDIT_EVENT, { detail: value }));
}

import {InstagramPosts} from "../DTO/InstagramPosts";
import {PaginationHandler} from "../PaginationHandler";

const postsObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE || !(node instanceof HTMLElement)) return;

            if ((node as HTMLElement).tagName === 'ARTICLE') {
                InstagramPosts.instance.addPosts()
                PaginationHandler.instance.appendButtonAtEndOfFeed()
            }
        });
    }
});

export function observeNewPosts() {
    const feed = document.querySelector('div:has(> article)')

    if (feed == null) return

    InstagramPosts.instance.addPosts()
    PaginationHandler.instance.appendButtonAtEndOfFeed()
    postsObserver.observe(feed, { childList: true });
}

export function stopObservingNewPosts() {
    postsObserver.disconnect()
}

export function getArticles() {
    const htmlElements = document.querySelectorAll('div article') as NodeListOf<HTMLElement>
    return Array.from(htmlElements).filter((article) => {
        return article.getBoundingClientRect().height > 0
    })
}
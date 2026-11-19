import {InstagramPosts} from "./DTO/InstagramPosts";
import {PaginationHandler} from "./PaginationHandler";

const postsObserver = new MutationObserver((mutations) => {
    if (document.querySelector('div:has(> article)') === null) return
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

postsObserver.observe(document.body, { subtree: true, childList: true})

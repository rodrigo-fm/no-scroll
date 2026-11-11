import {InstagramPosts} from "../DTO/InstagramPosts";
import {PaginationHandler} from "../PaginationHandler";

const postsObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        InstagramPosts.instance.addPosts(mutation.addedNodes)
    }

    PaginationHandler.instance.appendButtonAtEndOfFeed()
});

export function observeNewPosts() {
    const container = document.querySelector('div:has(> article)');

    if (container != null) {
        InstagramPosts.instance.addPosts(document.querySelectorAll('div article'))
        postsObserver.observe(container, {
            childList: true,
            subtree: true,
        });
    }
}

export function stopObservingNewPosts() {
    console.log("stopObservingNewPosts")
    postsObserver.disconnect()
}


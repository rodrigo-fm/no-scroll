import {InstagramPosts} from "../DTO/InstagramPosts";
import {MAX_INSTAGRAM_POSTS_PER_PAGE} from "../costants";

const postsObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        InstagramPosts.instance.addPosts(mutation.addedNodes)
    }

    if (InstagramPosts.instance.posts.size > MAX_INSTAGRAM_POSTS_PER_PAGE) {
        // TODO: append button after element ${feed-item--${MAX_INSTAGRAM_POSTS_PER_PAGE} here
    }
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


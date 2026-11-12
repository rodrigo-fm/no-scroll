import {observeNewPosts, stopObservingNewPosts} from "./listeners/posts_listener";

const mainPageObserver = new MutationObserver(() => {
    const isMainPage = window.location.href === "https://www.instagram.com/"
    const feed = document.querySelector('div:has(> article)');

    console.log("feed ", feed)

    if (isMainPage && feed != null) {
        observeNewPosts()
    } else {
        stopObservingNewPosts()
    }
});

mainPageObserver.observe(document.body, {
    childList: true,
    subtree: true,
});
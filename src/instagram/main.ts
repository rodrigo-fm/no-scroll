import {observeNewPosts, stopObservingNewPosts} from "./listeners/posts_listener";

window.navigation?.addEventListener('navigatesuccess', () => {
    validateURL()
});

(() => { validateURL() })()

function validateURL() {
    const isMainPage = window.location.href === "https://www.instagram.com/"
    const feed = document.querySelector('div:has(> article)');

    if (isMainPage && feed != null) observeNewPosts()
    else stopObservingNewPosts()
}
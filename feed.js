import {addIndexes, feedObserver} from "./feedObserver";

function isMainPage() {
    return location.hostname === "www.instagram.com" &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

const mainPageObserver = new MutationObserver(() => {
    if (isMainPage()) {
        mainPageObserver.disconnect()
        addIndexes()
        const feed = document.querySelector("div:has(> article)")
        feedObserver.observe(feed, { childList: true })
    }
});

mainPageObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});

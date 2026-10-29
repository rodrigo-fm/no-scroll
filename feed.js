function isMainFeed() {
    return location.hostname === "www.instagram.com" &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

const feedObserver = new MutationObserver(() => {
    if (isMainFeed()) {
        const feed = document.querySelector("div:has(> article)")
        feed.style.setProperty("padding", "0", "important");
        syncArticleIds();
    }
});

feedObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});
function isMainFeed() {
    return location.hostname === "www.instagram.com" &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

const feedObserver = new MutationObserver(() => {
    if (isMainFeed()) feedObserver.disconnect();
});

feedObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});
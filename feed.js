let index = 1
let maxPosts = 8

const mainPageObserver = new MutationObserver(() => {
    if (isMainPage()) {
        mainPageObserver.disconnect()
        addIndexes()
        const feed = document.querySelector("div:has(> article)")
        feed.style.setProperty("padding", "0", "important")
        feedObserver.observe(feed, { childList: true })
    }
});

const feedObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
            if (mutation.previousSibling?.nodeName === "ARTICLE") {
                node.id = `feed-post--${index}`
                if (index > maxPosts) {
                    node.style.display = 'none'
                }
                index++
            }
        })
        mutation.removedNodes.forEach((_) => {
            if (mutation.previousSibling?.nodeName === "ARTICLE") index--
        })
    }
    if (index > maxPosts) {
        browser.runtime.sendMessage({
            type: "BLOCK_REQUESTS",
            data: { blockRequest: index > maxPosts }
        }).then(response => console.log(response)).catch(console.error)
    }
})

function addIndexes() {
    console.log(`indexes`)
    document.querySelectorAll("article").forEach((article) => {
        article.id = `feed-post--${index}`
        index++
    })
}

mainPageObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});

function isMainPage() {
    return location.hostname === "www.instagram.com" &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

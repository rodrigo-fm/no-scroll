let maxPosts = 6

const paginationObserver = new MutationObserver(() => {
    const feedContainer = document.querySelector("div:has(> article)");
    if (!feedContainer) return;

    const feed = document.querySelectorAll('article[id^="feed-post--"]');
    const lastId = feed[feed.length - 1].id.replace("feed-post--", "")

    feedContainer.style.setProperty("padding-bottom", "0px", "important");
    browser.runtime.sendMessage({ blockRequest: lastId >= maxPosts })

    if (lastId >= maxPosts) {
        appendButton(feedContainer);
    }
});

paginationObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});

function appendButton(feedContainer) {
    let button = document.getElementById("no-scroll-read-more");

    if (!button) {
        button = document.createElement("button");
        button.id = "no-scroll-read-more";
        button.type = "button";
        button.textContent = "Load more posts";
        button.addEventListener("click", () => {
            maxPosts += 6;
            browser.runtime.sendMessage({ blockRequest: false })
            console.log(`maxPosts: ${maxPosts}`)
        });
    }

    if (feedContainer.nextElementSibling !== button) {
        feedContainer.insertAdjacentElement("afterend", button);
    }
}
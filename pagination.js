const paginationObserver = new MutationObserver(() => {
    const feedContainer = document.querySelector("div:has(> article)");
    if (!feedContainer) return;

    const feed = feedContainer.querySelectorAll("article");

    if (feed.length > 6) {
        appendButton(feedContainer);
        browser.runtime.sendMessage({ blockRequest: true })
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
        button.textContent = "Read more news";
    }

    if (feedContainer.nextElementSibling !== button) {
        feedContainer.insertAdjacentElement("afterend", button);
    }
}
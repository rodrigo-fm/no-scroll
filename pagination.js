let maxPosts = 6

const paginationObserver = new MutationObserver(() => {
    const feedContainer = document.querySelector("div:has(> article)");
    if (!feedContainer) return;

    const feed = document.querySelectorAll('article[id^="feed-post--"]');
    const lastPostId = Number(feed[feed.length - 1].replace('feed-post--', ''))

    if (lastPostId > currentPage) {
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
        button.textContent = "Read more news";
        button.addEventListener("click", () => {
            maxPosts += 6;
            button.style.display = 'none'
            console.log(`maxPosts: ${maxPosts}`)
        });
    }

    if (feedContainer.nextElementSibling !== button) {
        feedContainer.insertAdjacentElement("afterend", button);
    }
}
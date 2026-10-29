let maxPosts = 6
const deferredArticles = []

const paginationObserver = new MutationObserver(() => {
    const feedContainer = document.querySelector("div:has(> article)");
    if (!feedContainer) return;

    feedContainer.style.setProperty("padding-bottom", "0px", "important");

    const feed = document.querySelectorAll('article[id^="feed-post--"]');

    feed.forEach((article) => {
        if (article) {
            const postNumber = Number(article.id.replace("feed-post--", ""));
            if (postNumber > maxPosts) {
                deferredArticles.push(article);
                article.remove();
            }
        }
    });

    if (feed.length === maxPosts) {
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
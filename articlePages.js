let endOfPage = false

function syncArticleIds() {
    const articles = [...document.querySelectorAll("article")];

    articles.forEach((article, index) => {
        const id = `feed-post--${index + 1}`;
        article.id = id;

        if (Number(id.replace("feed-post--", "")) >= 9) {
            if (!endOfPage) {
                endOfPage = true
                browser.runtime.sendMessage({ blockRequest: true })
            }
            article.style.display = "none";
        }
    });
}
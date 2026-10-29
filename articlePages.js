const root = document.querySelector("div:has(> article)");
const idPattern = /^feed-post--(\d+)$/;

function syncArticleIds() {
    const articles = [...root.querySelectorAll(":scope > article")];
    const anchorIndex = articles.findIndex(article =>
        idPattern.test(article.id)
    );

    if (anchorIndex === -1) {
        articles.forEach((article, index) => {
            article.id = `feed-post--${index + 1}`;
        });
        return;
    }

    const anchorNumber = Number(articles[anchorIndex].id.match(idPattern)[1]);

    articles.forEach((article, index) => {
        const number = anchorNumber + index - anchorIndex;
        article.id = `feed-post--${number}`;
    });
}

syncArticleIds();

const articleObserver = new MutationObserver(syncArticleIds);
articleObserver.observe(root, { childList: true, subtree: true });

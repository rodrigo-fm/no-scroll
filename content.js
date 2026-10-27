// tag com
// document.querySelector("div:has(> article)")
// posts are fetched using graphql: https://www.instagram.com/graphql/query
// deve esconder esse elemento: document.querySelector('[data-visualcompletion="loading-state"]').parentElement

function isMainFeed() {
    return location.hostname === "www.instagram.com" &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

function checkForFeed() {
    if (!isMainFeed()) return false;

    console.log("Reached the main feed");
    return true;
}

const observer = new MutationObserver(() => {
    if (checkForFeed()) {
        observer.disconnect();
    }
});

if (!checkForFeed()) {
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
}

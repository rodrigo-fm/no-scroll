// tag com
// document.querySelector("div:has(> article)")

function isMainFeed() {
    return location.hostname.endsWith("instagram.com") &&
        location.pathname === "/" &&
        document.querySelectorAll("article").length > 0;
}

function checkForFeed() {
    if (!isMainFeed()) return false;

    console.log("Reached the main feed");
    // observer.disconnect();
    return true;
}

const observer = new MutationObserver(checkForFeed);

if (!checkForFeed()) {
    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
}

// document.querySelector("div:has(> article)")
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

function hideLoadingStateParent() {
    const loadingState = document.querySelector('[data-visualcompletion="loading-state"]');
    const parent = loadingState?.parentElement;

    if (parent) {
        parent.style.setProperty("display", "none", "important");
    }
}

const loadingStateObserver = new MutationObserver(hideLoadingStateParent);
loadingStateObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});
hideLoadingStateParent();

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
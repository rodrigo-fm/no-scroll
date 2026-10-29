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
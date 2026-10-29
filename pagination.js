const paginationObserver = new MutationObserver(() => {
    const feed = document.querySelector("div:has(> article)").querySelectorAll("article")

    if (feed.length > 6) {
        // appendButton(feed)
        browser.runtime.sendMessage({ blockRequest: true })
    }
});

paginationObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});

// TODO: appendButton is crashing stuff, gotta learn how to debug browser extension
function appendButton(feed){
    console.log("append button called")
    const button = document.createElement("a");
    const buttonText = document.createElement("span");

    button.href = "#";
    buttonText.innerText = "Read more news";

    button.appendChild(buttonText);
    feed.appendChild(button);
}
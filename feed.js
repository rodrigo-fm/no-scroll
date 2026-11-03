let index = 1
let maxPosts = 8
let buttonAppended = false

const urlRegex = /^\/(?:p|reels)\/[A-Za-z0-9_-]+\/?$/;
const postsMap = new Map()

function sendBlockMessage(value) {
    // browser.runtime.sendMessage({
    //     type: "BLOCK_REQUESTS",
    //     data: {blockRequest: value}
    // }).then(response => console.log(response)).catch(console.error)
    // appendButton()
}

function addToMap(node) {
    let key = ""
    Array.from(node.getElementsByTagName('a')).forEach((link) => {
        const url = link.href.replace("https://www.instagram.com", "")
        if (urlRegex.test(url)) key = url
    })
    if (node.previousSibling === null && key !== "") {
        postsMap.set(key, true)
    }
}

////////////////////////////////
// Feed observer logic
////////////////////////////////
const feedObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
            // if (mutation.previousSibling?.nodeName === "ARTICLE" && node.nodeName === "ARTICLE") {
            //     node.id = `feed-post--${index}`
            //     if (index > maxPosts) {
            //         node.style.display = 'none'
            //     }
            //     index++
            // }
        })
        mutation.removedNodes.forEach((node) => {
            addToMap(node)
            // if (mutation.previousSibling?.nodeName === "ARTICLE" && node.nodeName === "ARTICLE") index--
        })
    }
    console.log(postsMap)
    // if (index > maxPosts) {
    //     sendBlockMessage(index > maxPosts)
    // }
})

function addIndexes() {
    document.querySelectorAll("article").forEach((article) => {
        if (article.id === "") {
            article.id = `feed-post--${index}`
            index++
        }
    })
}

////////////////////////////////
// Button append logic
////////////////////////////////
function appendButton() {
    const article = document.getElementById(`feed-post--${maxPosts}`)
    if (article && !buttonAppended) {
        const button = document.createElement("button")
        button.type = "button"
        button.textContent = "Carregar mais postagens"

        button.addEventListener("click", () => {
            console.log("click click click")
            for (let i = maxPosts + 1; i <= maxPosts + 8; i++) {
                const hiddenArticle = document.getElementById(`feed-post--${maxPosts}`)
                if (hiddenArticle) {
                    hiddenArticle.style.display = 'block'
                }
            }
            maxPosts += 8
            console.log(`max posts: ${maxPosts}`)
            sendBlockMessage(false)
            button.remove()
        })

        article.insertAdjacentElement("afterend", button)

        buttonAppended = true
    }
}

////////////////////////////////
// Main page observer logic
////////////////////////////////
setInterval(() => {
    if (isMainPage()) {
        // addIndexes()

        const feed = document.querySelector("div:has(> article)")
        // feed.style.setProperty("padding", "0", "important")

        feedObserver.observe(feed, {childList: true})
    } else {
        feedObserver.disconnect()
        maxPosts = 8
        postsMap.clear()
    }
}, 1000);

function isMainPage() {
    return location.hostname === "www.instagram.com" && location.pathname === "/"
}

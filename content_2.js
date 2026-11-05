let initialMargins = 0
let currentPosition = 0
let scrollLimit = Number.MAX_SAFE_INTEGER
let maxPostsAllowed = POSTS_PER_PAGE

const POSTS_PER_PAGE = 6
const validPostURLRegex = /^https?:\/\/(?:www\.)?instagram\.com\/p\/[A-Za-z0-9_-]+\/?(?:[?#].*)?$/;
const posts = new Map()

/////////////////////////////////
// Scroll limit implementation
/////////////////////////////////
function isValidPostURL(url) {
    return url.test(validPostURLRegex)
}

function getPostURL(url) {
    return url.replace("www.instagram.com/p", "")
}

function defineScrollLimit() {
    const feed = Array.from(document.querySelectorAll("main article"))
    if (!feed) return

    feed.filter((article) => article.getBoundingClientRect().height > 0).forEach((article) => {
        const links = Array.from(article.querySelectorAll("article a[href]"))
        links.forEach((link) => {
            if (isValidPostURL(link) && !posts.has(getPostURL(link))) {
                posts.set(getPostURL(link), article.getBoundingClientRect().height)
            }
        })
    })
    console.log("define feed")
}

import {posts, state, validPostURLRegex} from "./constants";

function isValidPostURL(url: string): boolean {
    return validPostURLRegex.test(url)
}

function getPostURL(url: string): string {
    return url.replace("www.instagram.com/p", "")
}

function calculateMargins() {
    if (state.initialMargins !== 0) return

    const stories = document.querySelector('[data-pagelet="story_tray"]')?.parentElement
    const parentElement = stories?.parentElement

    if (stories === null || stories === undefined) return
    if (parentElement === null || parentElement === undefined) return

    const marginTop = parseFloat(getComputedStyle(parentElement).marginTop)
    const marginBottom = parseFloat(getComputedStyle(stories).marginBottom)
    const height = stories.getBoundingClientRect().height

    console.log(`marginTop: ${marginTop} | marginBottom: ${marginBottom} | height: ${height}`)
    state.initialMargins = marginTop + marginBottom + height
    console.log(`initial margin in pixels: ${state.initialMargins}`)
}

function defineScrollLimit() {
    const feed = Array.from(document.querySelectorAll("main article"))
    if (!feed) return

    // feed.filter((article) => article.getBoundingClientRect().height > 0).forEach((article) => {
    //     const links = Array.from(article.querySelectorAll("article a[href]"))
    //     links.forEach((link) => {
    //         if (isValidPostURL(link) && !posts.has(getPostURL(link))) {
    //             posts.set(getPostURL(link), article.getBoundingClientRect().height)
    //         }
    //     })
    // })
    console.log("define feed")
}

export function initScroll() {
    window.addEventListener('scroll', () => {
        if (location.href !== "https://www.instagram.com/") {
            console.log("returning")
            return
        }
        calculateMargins()
        defineScrollLimit()
        state.currentPosition = window.scrollY
        console.log(`current scroll position: ${state.currentPosition}`)

        if (posts.size >= state.maxPostsAllowed) {
            for (let i = 0; i < state.maxPostsAllowed; i++) {

            }
        }

        if (window.scrollY >= state.scrollLimit) window.scrollTo(0, state.scrollLimit)
    }, { passive: true })
}
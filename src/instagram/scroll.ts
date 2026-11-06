import {state} from "./constants";
import {InstagramPosts} from "./DTO/InstagramPost";
import {appendButton, removeButton} from "./button";

function calculateMargins() {
    if (state.initialMargins !== 0) return

    const stories = document.querySelector('[data-pagelet="story_tray"]')?.parentElement
    const parentElement = stories?.parentElement

    if (stories === null || stories === undefined) return
    if (parentElement === null || parentElement === undefined) return

    const marginTop = parseFloat(getComputedStyle(parentElement).marginTop)
    const marginBottom = parseFloat(getComputedStyle(stories).marginBottom)
    const height = stories.getBoundingClientRect().height

    state.initialMargins = marginTop + marginBottom + height
}

function defineScrollLimit() {
    const feed = document.querySelectorAll("main article")
    if (!feed) return

    InstagramPosts.instance.appendPostsToMap(feed)
}

export function initScroll() {
    window.addEventListener('scroll', () => {
        if (location.href !== "https://www.instagram.com/") return

        calculateMargins()
        defineScrollLimit()

        const postsHeight = InstagramPosts.instance.getTotalPostsHeight()

        if (postsHeight === null) return

        const limit = postsHeight + state.initialMargins

        if (window.scrollY + state.initialMargins >= limit) {
            window.scrollTo(0, limit)
            appendButton()
        } else {
            removeButton()
        }

        if (window.scrollY >= limit) window.scrollTo(0, limit)
    }, { passive: true })
}
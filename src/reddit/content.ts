import {redditState} from "./constants";
import {RedditPosts} from "./DTO/RedditPost";
import {appendButton, removeButton} from "./button";

function calculateMargins() {
    // TODO: calculate it later
    // if (redditState.initialMargins !== 0) return
    //
    // const stories = document.querySelector('[data-pagelet="story_tray"]')?.parentElement
    // const parentElement = stories?.parentElement
    //
    // if (stories === null || stories === undefined) return
    // if (parentElement === null || parentElement === undefined) return
    //
    // const marginTop = parseFloat(getComputedStyle(parentElement).marginTop)
    // const marginBottom = parseFloat(getComputedStyle(stories).marginBottom)
    // const height = stories.getBoundingClientRect().height
    //
    // redditState.initialMargins = marginTop + marginBottom + height
}

function defineScrollLimit() {
    const feed = document.querySelectorAll("shreddit-feed article")
    if (!feed) return

    RedditPosts.instance.appendPostsToMap(feed)
}

function initScroll() {
    window.addEventListener('scroll', () => {
        if (location.href !== "https://www.reddit.com/") return

        calculateMargins()
        defineScrollLimit()

        const postsHeight = RedditPosts.instance.getTotalPostsHeight()

        if (postsHeight === null) return

        const limit = postsHeight + redditState.initialMargins

        if (window.scrollY + redditState.initialMargins + 200 >= limit) {
            window.scrollTo(0, limit)
            appendButton()
        } else {
            removeButton()
        }
    }, { passive: true })
}

initScroll()
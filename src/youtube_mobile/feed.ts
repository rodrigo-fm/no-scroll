const HOME_PATH = "/"
const SUBSCRIPTIONS_PATH = "/feed/subscriptions"

const PAGINATED_PATHS = [HOME_PATH, SUBSCRIPTIONS_PATH]
const FEED_SELECTOR = ".rich-grid-renderer-contents"
const LOADER_TAG = "ytm-continuation-item-renderer"
// YouTube updates these classes when the screen is resized or rotated.
const SINGLE_COLUMN_SELECTOR = ".rich-grid-single-column"
const MID_ROW_POST_SELECTOR = "ytm-rich-item-renderer:not(.is-in-first-col)"

/** Other pages, such as channels, use the same feed markup but must keep their infinite scroll. */
export function findPaginatedFeed(): Element | null {
    return PAGINATED_PATHS.includes(location.pathname) ? document.querySelector(FEED_SELECTOR) : null
}

/** YouTube requests the next page when this element becomes visible. It is absent once the feed ends. */
export function findLoader(feed: Element): HTMLElement | null {
    return feed.querySelector<HTMLElement>(`:scope > ${LOADER_TAG}`)
}

export function hasSingleColumn(feed: Element): boolean {
    return feed.closest(SINGLE_COLUMN_SELECTOR) !== null
}

/** Extends the number of posts to show so that the last row has no gaps. */
export function completeLastRow(feed: Element, postsCount: number): number {
    while (feed.children[postsCount]?.matches(MID_ROW_POST_SELECTOR)) postsCount++
    return postsCount
}

export function makeHidePostsRule(shownPostsCount: number): string {
    return `${FEED_SELECTOR} > :nth-child(n + ${shownPostsCount + 1}):not(${LOADER_TAG}) { display: none !important; }`
}

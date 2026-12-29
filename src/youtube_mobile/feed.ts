const HOME_PATH = "/"
const SUBSCRIPTIONS_PATH = "/feed/subscriptions"

const PAGINATED_PATHS = [HOME_PATH, SUBSCRIPTIONS_PATH]
const FEED_SELECTOR = ".rich-grid-renderer-contents"
const LOADER_SELECTOR = ":scope > ytm-continuation-item-renderer"

/** Other pages, such as channels, use the same feed markup but must keep their infinite scroll. */
export function findPaginatedFeed(): Element | null {
    return PAGINATED_PATHS.includes(location.pathname) ? document.querySelector(FEED_SELECTOR) : null
}

/** YouTube requests the next page when this element becomes visible. It is absent once the feed ends. */
export function findLoader(feed: Element): HTMLElement | null {
    return feed.querySelector<HTMLElement>(LOADER_SELECTOR)
}

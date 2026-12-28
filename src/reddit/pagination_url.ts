const HOME_FEED_PREFIX = "www.reddit.com/svc/shreddit/feeds/interest-home-feed?after=";
const LOGGED_OUT_HOME_FEED_PREFIX = "www.reddit.com/svc/shreddit/feeds/home-feed?after=";
const POPULAR_FEED_PREFIX = "www.reddit.com/svc/shreddit/feeds/popular-feed?after=";
const SUBREDDIT_PREFIX = "www.reddit.com/svc/shreddit/community-more-posts"

const PAGINATION_PREFIXES = [HOME_FEED_PREFIX, LOGGED_OUT_HOME_FEED_PREFIX, POPULAR_FEED_PREFIX, SUBREDDIT_PREFIX];

/**
 * Identifies the feed page a URL loads, or returns null if it isn't a "load more posts" URL.
 * The session id is part of the key because different feeds can share the same cursor.
 */
export function getPageKey(url: string | URL): string | null {
    try {
        const parsed = new URL(url, location.href);
        const fullUrl = `${parsed.hostname}${parsed.pathname}${parsed.search}`;
        const cursor = parsed.searchParams.get("after");

        // Reloading a subreddit feed uses the pagination endpoint without a cursor and must not be blocked.
        if (cursor === null || !PAGINATION_PREFIXES.some((prefix) => fullUrl.startsWith(prefix))) return null;
        return `${parsed.pathname}|${cursor}|${parsed.searchParams.get("navigationSessionId")}`;
    } catch {
        return null;
    }
}

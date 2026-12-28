import {SET_SHOULD_CANCEL_REDDIT_EVENT} from "./events";

const HOME_FEED_PREFIX = "www.reddit.com/svc/shreddit/feeds/interest-home-feed?after=";
const SUBREDDIT_PREFIX = "www.reddit.com/svc/shreddit/community-more-posts"

let shouldCancel = false;
const heldRequests: Array<() => void> = [];

function releaseHeldRequests(): void {
    while (heldRequests.length > 0) {
        heldRequests.shift()?.();
    }
}

function hold<T>(send: () => T | Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        heldRequests.push(() => {
            try {
                Promise.resolve(send()).then(resolve, reject);
            } catch (error) {
                reject(error);
            }
        });
    });
}

function isLoadMorePostsUrl(url: string | URL): boolean {
    try {
        const parsed = new URL(url, location.href);
        const fullUrl = `${parsed.hostname}${parsed.pathname}${parsed.search}`
        // if (fullUrl.includes("svc/shreddit/community-more-posts")) console.log(`fullUrl: ${fullUrl} | startsWith: ${fullUrl.startsWith(HOME_FEED_PREFIX) || fullUrl.startsWith(SUBREDDIT_PREFIX)}`);
        return fullUrl.startsWith(HOME_FEED_PREFIX) || fullUrl.startsWith(SUBREDDIT_PREFIX);
    } catch {
        return false;
    }
}

const originalFetch = window.fetch;
window.fetch = function (this: unknown, input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = input instanceof Request ? input.url : input;
    const isTarget = isLoadMorePostsUrl(url);

    if (!isTarget || !shouldCancel) return originalFetch.call(this, input, init);
    return hold(() => originalFetch.call(this, input, init));
};

const xhrState = new WeakMap<XMLHttpRequest, { isTarget: boolean; aborted: boolean }>();
const originalOpen = XMLHttpRequest.prototype.open;
const originalSend = XMLHttpRequest.prototype.send;
const originalAbort = XMLHttpRequest.prototype.abort;

XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, ...args: any[]) {
    xhrState.set(this, { isTarget: isLoadMorePostsUrl(args[1]), aborted: false });
    return (originalOpen as any).apply(this, args);
} as typeof XMLHttpRequest.prototype.open;

XMLHttpRequest.prototype.abort = function (this: XMLHttpRequest) {
    const state = xhrState.get(this);
    if (state) state.aborted = true;
    return originalAbort.call(this);
};

XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
    const state = xhrState.get(this);
    if (!state?.isTarget || !shouldCancel) return originalSend.call(this, body);

    state.aborted = false;
    heldRequests.push(() => {
        if (!state.aborted) originalSend.call(this, body);
    });
};

window.addEventListener(SET_SHOULD_CANCEL_REDDIT_EVENT, (event: Event) => {
    console.log("event received")
    const value = (event as CustomEvent).detail;
    if (typeof value !== "boolean") return;
    console.log(`should cancel: ${shouldCancel}`)
    shouldCancel = value;
    if (!shouldCancel) releaseHeldRequests();
});

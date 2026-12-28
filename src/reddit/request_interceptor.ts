import {LOAD_NEXT_PAGE_REDDIT_EVENT} from "./events";
import {getPageKey} from "./pagination_url";

// Every page is held until the user asks for it, so nothing can load before the content script is ready.
const allowedPages = new Set<string>();
const heldRequests = new Map<string, Array<() => void>>();

function holdUntilAllowed(pageKey: string, send: () => void): void {
    heldRequests.set(pageKey, [...(heldRequests.get(pageKey) ?? []), send]);
}

function allowPage(pageKey: string): void {
    const requests = heldRequests.get(pageKey) ?? [];
    allowedPages.add(pageKey);
    heldRequests.delete(pageKey);
    requests.forEach((send) => send());
}

function hold<T>(pageKey: string, send: () => T | Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        holdUntilAllowed(pageKey, () => {
            try {
                Promise.resolve(send()).then(resolve, reject);
            } catch (error) {
                reject(error);
            }
        });
    });
}

const originalFetch = window.fetch;
window.fetch = function (this: unknown, input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const pageKey = getPageKey(input instanceof Request ? input.url : input);

    if (pageKey === null || allowedPages.has(pageKey)) return originalFetch.call(this, input, init);
    return hold(pageKey, () => originalFetch.call(this, input, init));
};

const xhrState = new WeakMap<XMLHttpRequest, { pageKey: string | null; aborted: boolean }>();
const originalOpen = XMLHttpRequest.prototype.open;
const originalSend = XMLHttpRequest.prototype.send;
const originalAbort = XMLHttpRequest.prototype.abort;

XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, ...args: any[]) {
    xhrState.set(this, { pageKey: getPageKey(args[1]), aborted: false });
    return (originalOpen as any).apply(this, args);
} as typeof XMLHttpRequest.prototype.open;

XMLHttpRequest.prototype.abort = function (this: XMLHttpRequest) {
    const state = xhrState.get(this);
    if (state) state.aborted = true;
    return originalAbort.call(this);
};

XMLHttpRequest.prototype.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
    const state = xhrState.get(this);
    if (!state || state.pageKey === null || allowedPages.has(state.pageKey)) return originalSend.call(this, body);

    state.aborted = false;
    holdUntilAllowed(state.pageKey, () => {
        if (!state.aborted) originalSend.call(this, body);
    });
};

window.addEventListener(LOAD_NEXT_PAGE_REDDIT_EVENT, (event: Event) => {
    const pageKey = (event as CustomEvent).detail;
    if (typeof pageKey === "string") allowPage(pageKey);
});

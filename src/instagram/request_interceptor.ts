// Runs in the page's MAIN world so it can delay Instagram's own feed pagination requests.
// Replaces the MV2-only blocking webRequest listener, so it works in Chrome and Firefox MV3.

import {SET_SHOULD_CANCEL_EVENT} from "./events";

const TARGET_HEADER_VALUE = "PolarisFeedRootPaginationCachedQuery_subscribe";
const GRAPHQL_PATH = "/graphql/";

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

function isGraphqlUrl(url: string | URL): boolean {
    try {
        const parsed = new URL(url, location.href);
        return parsed.hostname === "www.instagram.com" && parsed.pathname.startsWith(GRAPHQL_PATH);
    } catch {
        return false;
    }
}

function hasTargetHeader(headers: HeadersInit | undefined): boolean {
    if (!headers) return false;
    try {
        for (const [, value] of new Headers(headers)) {
            if (value === TARGET_HEADER_VALUE) return true;
        }
    } catch {
        // Invalid headers: let the original fetch handle the error.
    }
    return false;
}

// fetch
const originalFetch = window.fetch;
window.fetch = function (this: unknown, input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = input instanceof Request ? input.url : input;
    const isTarget =
        isGraphqlUrl(url) &&
        (hasTargetHeader(init?.headers) || (input instanceof Request && hasTargetHeader(input.headers)));

    if (!isTarget || !shouldCancel) return originalFetch.call(this, input, init);
    return hold(() => originalFetch.call(this, input, init));
};

// XMLHttpRequest
const xhrState = new WeakMap<XMLHttpRequest, { isGraphql: boolean; isTarget: boolean; aborted: boolean }>();
const originalOpen = XMLHttpRequest.prototype.open;
const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
const originalSend = XMLHttpRequest.prototype.send;
const originalAbort = XMLHttpRequest.prototype.abort;

XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, ...args: any[]) {
    xhrState.set(this, { isGraphql: isGraphqlUrl(args[1]), isTarget: false, aborted: false });
    return (originalOpen as any).apply(this, args);
} as typeof XMLHttpRequest.prototype.open;

XMLHttpRequest.prototype.setRequestHeader = function (this: XMLHttpRequest, name: string, value: string) {
    const state = xhrState.get(this);
    if (state?.isGraphql && value === TARGET_HEADER_VALUE) state.isTarget = true;
    return originalSetRequestHeader.call(this, name, value);
};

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

window.addEventListener(SET_SHOULD_CANCEL_EVENT, (event: Event) => {
    const value = (event as CustomEvent).detail;
    if (typeof value !== "boolean") return;
    shouldCancel = value;
    if (!shouldCancel) releaseHeldRequests();
});

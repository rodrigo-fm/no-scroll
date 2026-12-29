import {SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT} from "./events";
import {findHomeFeed, findLoader} from "./home_feed";

const BROWSE_PATH = "/youtubei/v1/browse";

interface LoaderElement extends HTMLElement {
    data?: { continuationEndpoint?: { continuationCommand?: { token?: string } } };
}

let isPaginationAllowed = false;
let heldRequests: Array<{ token: string; send: () => void }> = [];

function isBrowseUrl(url: string | URL): boolean {
    try {
        return new URL(url, location.href).pathname === BROWSE_PATH;
    } catch {
        return false;
    }
}

function getNextPageToken(): string | null {
    const feed = findHomeFeed();
    const loader: LoaderElement | null = feed && findLoader(feed);
    return loader?.data?.continuationEndpoint?.continuationCommand?.token ?? null;
}

async function readContinuationToken(request: Request): Promise<string | null> {
    try {
        const body = (await request.blob()).stream();
        const isCompressed = request.headers.get("content-encoding") === "gzip";
        const json = isCompressed ? body.pipeThrough(new DecompressionStream("gzip")) : body;
        return (await new Response(json).json()).continuation ?? null;
    } catch {
        return null;
    }
}

function hold(token: string, send: () => Promise<Response>): Promise<Response> {
    return new Promise((resolve, reject) => {
        heldRequests.push({ token, send: () => send().then(resolve, reject) });
    });
}

const originalFetch = window.fetch;
window.fetch = function (this: unknown, input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = input instanceof Request ? input.url : input;
    const nextPageToken = !isPaginationAllowed && isBrowseUrl(url) ? getNextPageToken() : null;
    if (nextPageToken === null) return originalFetch.call(this, input, init);

    const request = input instanceof Request && init === undefined ? input : new Request(input, init);
    const send = (): Promise<Response> => originalFetch.call(this, request);

    // Topic chips, returning to the home page and opening other tabs use the same URL and must not be held.
    return readContinuationToken(request.clone()).then((token) =>
        token === nextPageToken && !isPaginationAllowed ? hold(token, send) : send()
    );
};

window.addEventListener(SET_PAGINATION_ALLOWED_YOUTUBE_MOBILE_EVENT, (event: Event) => {
    isPaginationAllowed = (event as CustomEvent).detail === true;
    if (!isPaginationAllowed) return;

    // Requests held for a feed that was replaced in the meantime are dropped.
    const nextPageToken = getNextPageToken();
    const requests = heldRequests.filter(({ token }) => token === nextPageToken);
    heldRequests = [];
    requests.forEach(({ send }) => send());
});

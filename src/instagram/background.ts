const INSTAGRAM_PATTERN = "*://www.instagram.com/graphql/*";

let shouldCancel: boolean = false;
const heldRequests: Array<() => void> = [];

function holdByHeader(
    details: browser.webRequest._OnBeforeSendHeadersDetails
): browser.webRequest.BlockingResponse | Promise<browser.webRequest.BlockingResponse> {
    const isTarget = (details.requestHeaders ?? []).some(
        (header) => header.value === "PolarisFeedRootPaginationCachedQuery_subscribe"
    );
    if (!isTarget || !shouldCancel) return {};

    return new Promise<browser.webRequest.BlockingResponse>((resolve) => {
        heldRequests.push(() => resolve({}));
    });
}

function releaseHeldRequests(): void {
    while (heldRequests.length > 0) {
        const release = heldRequests.shift();
        release?.();
    }
}

browser.webRequest.onBeforeSendHeaders.addListener(
    holdByHeader,
    { urls: [INSTAGRAM_PATTERN] },
    ["requestHeaders", "blocking"]
);

browser.runtime.onMessage.addListener((message: any) => {
    if (message?.type === "setShouldCancel" && typeof message.value === "boolean") {
        shouldCancel = message.value;
        if (!shouldCancel) releaseHeldRequests();
    }
});

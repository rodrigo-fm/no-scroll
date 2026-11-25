const INSTAGRAM_PATTERN = "*://www.instagram.com/graphql/*";

let shouldCancel: boolean = false;

function blockByHeader(
    details: browser.webRequest._OnBeforeSendHeadersDetails
): browser.webRequest.BlockingResponse {
    for (const header of details.requestHeaders ?? []) {
        if (header.name.toLowerCase() !== "x-fb-friendly-name") continue;
        return { cancel: shouldCancel };
    }
    return {};
}

browser.webRequest.onBeforeSendHeaders.addListener(
    blockByHeader,
    { urls: [INSTAGRAM_PATTERN] },
    ["requestHeaders", "blocking"]
);

browser.runtime.onMessage.addListener((message: any) => {
    if (message?.type === "setShouldCancel" && typeof message.value === "boolean") {
        shouldCancel = message.value;
    }
});

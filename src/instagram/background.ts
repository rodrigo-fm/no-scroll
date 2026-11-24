const INSTAGRAM_PATTERN = "*://www.instagram.com/graphql/*";

function blockByHeader(
    details: browser.webRequest._OnBeforeSendHeadersDetails
): browser.webRequest.BlockingResponse {
    for (const header of details.requestHeaders ?? []) {
        if (header.name.toLowerCase() !== "x-fb-friendly-name") continue;

        console.log(`blocked ${details.method} ${details.url}`);
        console.log(`${header.name}: ${header.value ?? "(binary value)"}`);
        return { cancel: true };
    }
    return {};
}

browser.webRequest.onBeforeSendHeaders.addListener(
    blockByHeader,
    { urls: [INSTAGRAM_PATTERN] },
    ["requestHeaders", "blocking"]
);
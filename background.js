console.log(`script reset`)

let blockRequest = false

browser.webRequest.onBeforeSendHeaders.addListener(
    (details) => {
        const isTimelineRequest = details.requestHeaders?.some(
            (header) => header.value.toLowerCase().includes("polarisfeed")
        );

        if (isTimelineRequest && blockRequest) {
            console.log(`blocking request`)
            console.log(details)
        }

        return (isTimelineRequest && blockRequest) ? {cancel: true} : {};
    },
    {
        urls: ["https://www.instagram.com/graphql/query*"]
    },
    ["blocking", "requestHeaders"]
);

browser.runtime.onMessage.addListener((message, _) => {
    console.log(`blockRequest: ${blockRequest}`)
    if (message.type === "BLOCK_REQUESTS") {
        blockRequest = message.data?.blockRequest
    }
})
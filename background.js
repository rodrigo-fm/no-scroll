browser.webRequest.onBeforeSendHeaders.addListener(
    (details) => {
        const isTimelineRequest = details.requestHeaders?.some(
            (header) =>
                header.name.toLowerCase() === "x-root-field-name" &&
                header.value === "xdt_api__v1__feed__timeline__connection"
        );

        return isTimelineRequest ? { cancel: true } : {};
    },
    {
        urls: ["https://www.instagram.com/graphql/query*"]
    },
    ["blocking", "requestHeaders"]
);

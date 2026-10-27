browser.webRequest.onBeforeRequest.addListener(
    (details) => {
        // documentUrl identifies the page that initiated this request.
        if (!details.documentUrl) {
            return {};
        }

        try {
            const page = new URL(details.documentUrl);

            // Block this endpoint only when the request comes from the home page.
            if (
                page.hostname === "www.instagram.com" &&
                page.pathname === "/"
            ) {
                console.log("Blocking Instagram feed request:", details.url);
                return { cancel: true };
            }
        } catch {
            // If the document URL can't be parsed, allow the request.
        }

        return {};
    },
    {
        urls: ["https://www.instagram.com/graphql/query*"]
    },
    ["blocking"]
);

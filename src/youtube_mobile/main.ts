import {YoutubeMobilePaginationHandler} from "./YoutubeMobilePaginationHandler";

const feedObserver = new MutationObserver(() => YoutubeMobilePaginationHandler.instance.sync())

feedObserver.observe(document.body, { subtree: true, childList: true })
YoutubeMobilePaginationHandler.instance.sync()

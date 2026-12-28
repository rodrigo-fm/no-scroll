import {RedditPaginationHandler} from "./RedditPaginationHandler";

const feedObserver = new MutationObserver(() => RedditPaginationHandler.instance.sync())

feedObserver.observe(document.body, { subtree: true, childList: true })
RedditPaginationHandler.instance.sync()

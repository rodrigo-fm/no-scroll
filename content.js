const PAGE_SIZE = 10;
const BUTTON_SPACE = 80;

let allowedCount = PAGE_SIZE;
let feed = null;
let currentPath = location.pathname;
let scheduledFrame = null;
let boundaryY = Infinity;

const postPositions = new Map();
const mountedArticles = new Set();
const previousInert = new Map();

function scheduleRefresh() {
    if (scheduledFrame !== null) return;

    scheduledFrame = requestAnimationFrame(() => {
        scheduledFrame = null;
        refresh();
    });
}

// Adapt this function to the feed container you inspected.
function findFeed() {
    // Only handle the home feed in this example.
    if (location.pathname !== "/") return null;

    const firstArticle = document.querySelector("main article");
    return firstArticle?.parentElement ?? null;
}

const feedObserver = new MutationObserver(scheduleRefresh);
const resizeObserver = new ResizeObserver(scheduleRefresh);

function reconcileFeed() {
    const routeChanged = location.pathname !== currentPath;

    if (routeChanged) {
        currentPath = location.pathname;
        allowedCount = PAGE_SIZE;
        postPositions.clear();
        boundaryY = Infinity;
    }

    const nextFeed = findFeed();

    if (nextFeed === feed) return;

    feedObserver.disconnect();
    resizeObserver.disconnect();

    for (const article of mountedArticles) {
        restoreArticle(article);
    }

    mountedArticles.clear();
    boundaryY = Infinity;
    feed = nextFeed;

    if (!feed) return;

    feedObserver.observe(feed, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["href"]
    });

    resizeObserver.observe(feed);
}

function getPostId(article) {
    for (const link of article.querySelectorAll("a[href]")) {
        const url = new URL(link.href, location.origin);

        if (url.origin !== location.origin) continue;

        const match = url.pathname.match(
            /^\/(p|reel)\/([^/]+)\/?$/
        );

        if (match) {
            return match[2]; // Instagram post shortcode.
        }
    }

    return null;
}

function getPostPosition(article) {
    const id = getPostId(article);

    if (!id) return null;

    if (!postPositions.has(id)) {
        postPositions.set(id, postPositions.size + 1);
    }

    return postPositions.get(id);
}

function refresh() {
    reconcileFeed();

    if (!feed) {
        gate.hidden = true;
        return;
    }

    const articles = [...feed.querySelectorAll(":scope > article")];
    const currentArticles = new Set(articles);

    // Release references to articles removed by virtualization.
    for (const article of mountedArticles) {
        if (!currentArticles.has(article)) {
            restoreArticle(article);
            resizeObserver.unobserve(article);
            mountedArticles.delete(article);
        }
    }

    const entries = articles.map(article => {
        if (!mountedArticles.has(article)) {
            mountedArticles.add(article);
            resizeObserver.observe(article);
        }

        return {
            article,
            position: getPostPosition(article)
        };
    });

    for (const { article, position } of entries) {
        // Unknown articles stay hidden until a permalink identifies them.
        const blocked = position === null || position > allowedCount;
        setArticleBlocked(article, blocked);
    }

    const lastAllowed = entries.find(
        entry => entry.position === allowedCount
    );

    const firstBlocked = entries.find(
        entry => entry.position !== null &&
            entry.position > allowedCount
    );

    updateBoundary(
        lastAllowed?.article ?? null,
        firstBlocked?.article ?? null
    );
}

function updateBoundary(lastAllowed, firstBlocked) {
    // Normally use the bottom of post 10, 20, 30...
    // If it was unmounted, use the first blocked article as a fallback.
    const anchor = lastAllowed ?? firstBlocked;

    if (!anchor) {
        boundaryY = Infinity;
        gate.hidden = true;
        return;
    }

    const rect = anchor.getBoundingClientRect();

    boundaryY = window.scrollY + (
        lastAllowed ? rect.bottom : rect.top
    );

    enforceBoundary();

    const viewportBoundary = boundaryY - window.scrollY;

    gate.hidden = viewportBoundary > window.innerHeight;

    // Position the extension UI near the boundary.
    gate.style.top = `${
        Math.max(8, Math.min(
            viewportBoundary + 12,
            window.innerHeight - 64
        ))
    }px`;

    gate.style.left = `${Math.max(8, rect.left)}px`;
    gate.style.width = `${
        Math.max(0, Math.min(rect.width, window.innerWidth - 16))
    }px`;
}

function enforceBoundary() {
    if (!Number.isFinite(boundaryY)) return;

    const maximumScroll = Math.max(
        0,
        boundaryY + BUTTON_SPACE - window.innerHeight
    );

    if (window.scrollY > maximumScroll) {
        window.scrollTo({
            top: maximumScroll,
            left: window.scrollX,
            behavior: "instant"
        });
    }
}

window.addEventListener("scroll", () => {
    enforceBoundary();
    scheduleRefresh();
}, { passive: true });

window.addEventListener("resize", scheduleRefresh);

function setArticleBlocked(article, blocked) {
    if (!blocked) {
        restoreArticle(article);
        return;
    }

    if (!previousInert.has(article)) {
        previousInert.set(article, article.inert);
    }

    article.classList.add("ig-pagination-blocked");
    article.inert = true;
}

function restoreArticle(article) {
    if (!previousInert.has(article)) return;

    article.classList.remove("ig-pagination-blocked");
    article.inert = previousInert.get(article);
    previousInert.delete(article);
}

const gate = document.createElement("div");
gate.hidden = true;

gate.style.cssText = `
  position: fixed;
  z-index: 2147483647;
`;

const shadow = gate.attachShadow({ mode: "closed" });

shadow.innerHTML = `
<style>
  button {
    box-sizing: border-box;
    width: 100%;
    padding: 14px 20px;
    border: 0;
    border-radius: 10px;
    background: linear-gradient(
      110deg,
      #833ab4 0%,
      #c13584 35%,
      #e1306c 65%,
      #fd1d1d 82%,
      #f77737 100%
    );
    color: white;
    font: 600 15px system-ui;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 3px solid black;
    outline-offset: 3px;
  }
</style>

  <button type="button">Carregar mais postagens</button>
`;

const showMoreButton = shadow.querySelector("button");

document.body.append(gate);

showMoreButton.addEventListener("click", () => {
    allowedCount += PAGE_SIZE;
    boundaryY = Infinity;
    refresh();
});

// Detect the feed appearing after the loading screen,
// or being replaced during client-side navigation.
const documentObserver = new MutationObserver(() => {
    if (
        location.pathname !== currentPath ||
        !feed ||
        !feed.isConnected
    ) {
        scheduleRefresh();
    }
});

documentObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
});

// pushState does not dispatch popstate.
// This small route check also catches navigation without DOM mutations.
setInterval(() => {
    if (location.pathname !== currentPath) {
        scheduleRefresh();
    }
}, 500);

window.addEventListener("popstate", scheduleRefresh);

scheduleRefresh();

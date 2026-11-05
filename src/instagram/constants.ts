export const POSTS_PER_PAGE = 6;
export const validPostURLRegex =
    /^https?:\/\/(?:www\.)?instagram\.com\/p\/[A-Za-z0-9_-]+\/?(?:[?#].*)?$/;

export const posts = new Map<string, number>();

export const state = {
    initialMargins: 0,
    currentPosition: 0,
    scrollLimit: Number.MAX_SAFE_INTEGER,
    maxPostsAllowed: POSTS_PER_PAGE,
};

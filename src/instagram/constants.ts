export const INSTAGRAM_POSTS_PER_PAGE = 6;
export const validPostURLRegex = /^https?:\/\/(?:www\.)?instagram\.com\/p\/[A-Za-z0-9_-]+\/?(?:[?#].*)?$/;

export const state = {
    initialMargins: 0,
    maxPostsAllowed: INSTAGRAM_POSTS_PER_PAGE,
};

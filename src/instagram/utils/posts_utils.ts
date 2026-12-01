import {PaginationHandler} from "../PaginationHandler";

export function getPosts(): HTMLElement[] {
    return Array.from(document.querySelectorAll('div article') as NodeListOf<HTMLElement>)
}

export function getPostUrl(post: HTMLElement): string {
    const adsPattern = /^https:\/\/www\.facebook\.com\/ads\/ig_redirect\/.*$/;
    if (PaginationHandler.instance.isMobileDevice) {
        const pattern = /^https:\/\/www\.instagram\.com\/[^/]+\/(?:p|reel)\/[^/]+\/$/;
        return Array.from(post.querySelectorAll('a')).find((anchor) => {
            return pattern.test(anchor.href) || adsPattern.test(anchor.href);
        })?.href ?? ""
    } else {
        const pattern = /^https:\/\/www\.instagram\.com\/p\/[^/]+\/$/;
        return Array.from(post.querySelectorAll('a')).find((anchor) => {
            return pattern.test(anchor.href) || adsPattern.test(anchor.href)
        })?.href ?? ""
    }
}
export function getPosts(): HTMLElement[] {
    return Array.from(document.querySelectorAll('div article') as NodeListOf<HTMLElement>)
}

export function getPostUrl(post: HTMLElement): string {
    return Array.from(post.querySelectorAll('a')).find((anchor) => {
        return anchor.href.includes("https://www.instagram.com/p")
    })?.href ?? ""
}
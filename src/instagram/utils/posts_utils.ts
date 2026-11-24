export function getPosts(): HTMLElement[] {
    const htmlElements = document.querySelectorAll('div article') as NodeListOf<HTMLElement>
    return Array.from(htmlElements).filter((article: HTMLElement) => {
        return article.getBoundingClientRect().height > 0
    })
}

export function getPostUrl(post: HTMLElement): string {
    return Array.from(post.querySelectorAll('a')).find((anchor) => {
        return anchor.href.includes("https://www.instagram.com/p")
    })?.href ?? ""
}
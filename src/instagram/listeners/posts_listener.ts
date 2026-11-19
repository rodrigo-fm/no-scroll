export function getArticles() {
    const htmlElements = document.querySelectorAll('div article') as NodeListOf<HTMLElement>
    return Array.from(htmlElements).filter((article) => {
        return article.getBoundingClientRect().height > 0
    })
}
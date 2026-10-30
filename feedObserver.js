let index = 1

export const feedObserver = new MutationObserver((mutations) => {
    console.log(mutations)
    for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
            if (mutation.previousSibling !== null) {
                node.id = `feed-post--${index}`
                index++
            }
        })
        mutation.removedNodes.forEach((_) => {
            if (mutation.previousSibling !== null) index--
        })
    }
})

export function addIndexes() {
    console.log(`indexes`)
    document.querySelectorAll("article").forEach((article) => {
        article.id = `feed-post--${index}`
        index++
    })
}
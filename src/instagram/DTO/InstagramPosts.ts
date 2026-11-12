import {PaginationHandler} from "../PaginationHandler";
import {getArticles} from "../listeners/posts_listener";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, boolean> // string: URL | boolean: should be visible
    currentButtonUrl?: string = undefined

    private constructor(posts: Map<string, boolean>) {
        this.posts = posts
    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts(new Map());
        return InstagramPosts.#instance;
    }

    addPosts = () => {
        const articles = getArticles()
        let hasCurrentButtonUrl = false

        articles.forEach((article) => {
            article.id = getPostUrl(article)
            if (this.posts.size < PaginationHandler.instance.maxAllowedPosts) {
                this.posts.set(article.id, true)
                if (this.posts.size === PaginationHandler.instance.maxAllowedPosts) {
                    this.currentButtonUrl = article.id
                    hasCurrentButtonUrl = true
                }
            }
            article.style.visibility = this.posts.get(article.id) != true ? 'hidden' : 'visible'
        })
        if (!hasCurrentButtonUrl) PaginationHandler.instance.removeButton()
    };

    initPosts = () => {
        const articles = getArticles()

        articles.forEach((article) => {
            article.id = getPostUrl(article)
            this.posts.set(article.id, true)
        })
    }
}

const getPostUrl = (post: HTMLElement) => {
    return Array.from(post.querySelectorAll('a')).find((anchor) => {
        return anchor.href.includes("https://www.instagram.com/p")
    })?.href ?? ""
}

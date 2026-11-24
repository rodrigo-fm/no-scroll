import {PaginationHandler} from "../PaginationHandler";
import {getPosts, getPostUrl} from "../utils/posts_utils";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, boolean> // string: post URL | boolean: should be visible
    currentButtonUrl?: string = undefined

    private constructor(posts: Map<string, boolean>) {
        this.posts = posts
    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts(new Map());
        return InstagramPosts.#instance;
    }

    addPosts = () => {
        const articles = getPosts()
        let hasCurrentButtonUrl = false

        articles.forEach((article: HTMLElement) => {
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
}

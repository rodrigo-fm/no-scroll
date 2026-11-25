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
        getPosts().forEach((post: HTMLElement) => {
            post.id = getPostUrl(post)
            if (!this.posts.has(post.id)) {
                this.posts.set(post.id, true)
                this.currentButtonUrl = [...this.posts.keys()].at(-1)
            }
        })
        blockRequests(this.posts.size >= PaginationHandler.instance.maxAllowedPosts)
    };
}

function blockRequests(value: boolean): void {
    browser.runtime.sendMessage({ type: "setShouldCancel", value });
}
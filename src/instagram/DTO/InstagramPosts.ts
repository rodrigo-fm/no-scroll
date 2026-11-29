import {getPosts, getPostUrl} from "../utils/posts_utils";
import {PaginationHandler} from "../PaginationHandler";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, boolean> // string: post URL | boolean: should be visible

    private constructor(posts: Map<string, boolean>) {
        this.posts = posts
    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts(new Map());
        return InstagramPosts.#instance;
    }

    getLastPostURL = (): string => [...this.posts.keys()].at(-1) ?? ""

    addPosts = () => {
        getPosts().forEach((post: HTMLElement) => {
            post.id = getPostUrl(post)
            if (!this.posts.has(post.id)) {
                PaginationHandler.instance.isLoadingPosts = false
                this.posts.set(post.id, true)
            }
        })
    };
}
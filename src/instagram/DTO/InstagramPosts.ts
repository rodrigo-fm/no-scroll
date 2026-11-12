import {PaginationHandler} from "../PaginationHandler";
import {FEED_POST_ID} from "../constants";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, string>

    private constructor(posts: Map<string, string>) {
        this.posts = posts
    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts(new Map());
        return InstagramPosts.#instance;
    }

    private addPost = (node: HTMLElement) => {
        const link = getPostUrl(node)
        if (link !== undefined) {
            if (this.posts.has(link)) node.id = this.posts.get(link) ?? ""
            else this.posts.set(link, `${FEED_POST_ID}${this.posts.size + 1}`)
        }
        console.log("posts", this.posts)
    }

    addPosts = (nodes: NodeList) => {
        for (const node of nodes) {
            if (!(node instanceof HTMLElement) || (node as HTMLElement).tagName !== "ARTICLE") continue

            this.addPost(node)

            if (getArticleIndexById(node) > PaginationHandler.instance.maxAllowedPosts) {
                node.style.visibility = 'hidden'
            }
        }
    }

    updatePostsVisibility = () => {
        let index = 0
        this.posts.values().forEach((_) => {
            const visible = index < PaginationHandler.instance.maxAllowedPosts
            const element = document.getElementById(`${FEED_POST_ID}${index + 1}`)

            if (element != null) {
                element.style.visibility = visible ? 'visible' : 'hidden'
            }
            index++
        })
    }
}

const getPostUrl = (post: HTMLElement) => {
    return Array.from(post.querySelectorAll('a')).find((anchor) => {
        return anchor.href.includes("https://www.instagram.com/p")
    })?.href
}

const getArticleIndexById = (node: HTMLElement) => {
    return parseInt(node.id.replace(`${FEED_POST_ID}`, ""))
}

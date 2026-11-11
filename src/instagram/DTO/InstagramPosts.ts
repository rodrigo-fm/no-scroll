import {PaginationHandler} from "../PaginationHandler";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, InstagramPost>

    private constructor(posts: Map<string, InstagramPost>) {
        this.posts = posts
    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts(new Map());
        return InstagramPosts.#instance;
    }

    private addPost = (node: HTMLElement) => {
        const post = InstagramPost.fromHtmlArticle(node)
        if (post === null) return
        if (!this.posts.has(post.link)) {
            post.id = this.posts.size + 1
            post.element.id = `feed-post--${post.id}`
            this.posts.set(post.link, post)
            return post
        } else {
            node.id = `feed-post--${this.posts.get(post.link)?.id ?? ""}`
            return this.posts.get(post.link)
        }
    }

    addPosts = (nodes: NodeList) => {
        for (const node of nodes) {
            if (!(node instanceof HTMLElement) || (node as HTMLElement).tagName !== "ARTICLE") continue

            const post = this.addPost(node)

            if (post != undefined && post.id > PaginationHandler.instance.maxAllowedPosts) {
                post.element.style.visibility = 'hidden'
            }
        }
    }

    getById = (id: number) => {
        if (id > this.posts.size) return null

        const article = document.getElementById(`feed-post--${id}`)

        if (article === null) return null

        return InstagramPost.fromHtmlArticle(article)
    }

    updatePostsVisibility = () => {
        for (const post of this.posts.values()) {
            const validId = post.id <= PaginationHandler.instance.maxAllowedPosts
            console.log(`post id ${post.id} is valid: ${validId}`)
            if (!validId) return
            post.element.style.visibility = 'visible'
        }
    }
}

class InstagramPost {
    id: number;
    link: string;
    height: number;
    element: HTMLElement;

    private constructor(id: number, link: string, height: number, element: HTMLElement) {
        this.id = id;
        this.link = link;
        this.height = height;
        this.element = element
    }

    static fromHtmlArticle(article: HTMLElement): InstagramPost | null {
        const height = article.getBoundingClientRect().height
        const link = Array.from(article.querySelectorAll('a')).find((anchor) => {
            return anchor.href.includes("https://www.instagram.com/p")
        })

        if (height === 0) return null
        if (link === undefined) return null

        return new InstagramPost(-1, link.href, height, article)
    }
}

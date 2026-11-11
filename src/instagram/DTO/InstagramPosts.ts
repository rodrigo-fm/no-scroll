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

    private addOrUpdatePost = (node: HTMLElement) => {
        const parsed = InstagramPost.fromHtmlArticle(node)
        if (parsed === null) return

        const existing = this.posts.get(parsed.link)

        if (existing) {
            existing.element = node
            node.id = `feed-post--${existing.id}`
            return existing
        }

        parsed.id = this.posts.size + 1
        parsed.element.id = `feed-post--${parsed.id}`
        this.posts.set(parsed.link, parsed)
        return parsed
    }

    addPosts = (nodes: NodeList) => {
        for (const node of nodes) {
            if (!(node instanceof HTMLElement) || (node as HTMLElement).tagName !== "ARTICLE") continue

            const post = this.addOrUpdatePost(node)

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
            post.element.style.visibility = validId ? 'visible' : 'hidden'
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

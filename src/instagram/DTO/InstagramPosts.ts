import {MAX_INSTAGRAM_POSTS_PER_PAGE} from "../costants";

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

            if (post != undefined && post.id > MAX_INSTAGRAM_POSTS_PER_PAGE) {
                post.element.style.visibility = 'hidden'
            }
            console.log("posts ", this.posts)
        }
    }

    getPostsUntilPosition = (position: number) => {
        if (position >= this.posts.size) return this.posts

        const result = new Map<string, InstagramPost>()
        for (const [key, post] of this.posts) {
            if (result.size >= position) break
            result.set(key, post)
        }
        return result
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

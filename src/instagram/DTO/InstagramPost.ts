import {state, validPostURLRegex} from "../constants";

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

    private isValidPostURL(url: string): boolean {
        return validPostURLRegex.test(url)
    }

    public appendPostsToMap(articlesList: NodeListOf<Element>) {
        const articles = Array.from(articlesList).filter((article) => {
            return article.getBoundingClientRect().height > 0
        })

        articles.forEach((article) => {
            const links = article.querySelectorAll('a')
            links.forEach((link) => {
                const key = link.href
                if (this.isValidPostURL(key) && !this.posts.has(key)) this.posts.set(
                    key,
                    InstagramPost.fromHtmlArticle(key, article)
                )
            })
        })
    }

    public getTotalPostsHeight(): number | null {
        if (this.posts.size < state.maxPostsAllowed) return null

        let height = 0
        const postValues = Array.from(this.posts.values())

        for (let i = 0; i < state.maxPostsAllowed; i++) {
            height += postValues[i].height
        }

        return height
    }
}

class InstagramPost {
    url: string;
    height: number;

    constructor(url: string, height: number) {
        this.url = url;
        this.height = height;
    }

    static fromHtmlArticle(link: string, article: Element): InstagramPost {
        return new InstagramPost(link, article.getBoundingClientRect().height)
    }
}



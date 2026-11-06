import {redditState} from "../constants";

export class RedditPosts {
    static #instance: RedditPosts;

    posts: Map<string, RedditPost>

    private constructor(posts: Map<string, RedditPost>) {
        this.posts = posts
    }

    public static get instance(): RedditPosts {
        if (!RedditPosts.#instance) RedditPosts.#instance = new RedditPosts(new Map());
        return RedditPosts.#instance;
    }

    public appendPostsToMap(articlesList: NodeListOf<Element>) {
        const articles = Array.from(articlesList).filter((article) => {
            return article.getBoundingClientRect().height > 0
        })

        articles.forEach((article) => {
            const link = article.querySelector('a')?.href
            if (link !== undefined && !this.posts.has(link)) {
                this.posts.set(link, RedditPost.fromHtmlArticle(link, article))
            }
        })
    }

    public getTotalPostsHeight(): number | null {
        if (this.posts.size < redditState.maxPostsAllowed) return null

        let height = 0
        const postValues = Array.from(this.posts.values())

        for (let i = 0; i < redditState.maxPostsAllowed; i++) {
            height += postValues[i].height
        }

        return height
    }
}

class RedditPost {
    id: string;
    url: string;
    height: number;

    constructor(id: string, url: string, height: number) {
        this.id = id;
        this.url = url;
        this.height = height;
    }

    static fromHtmlArticle(link: string, article: Element): RedditPost {
        return new RedditPost(article.id, link, article.getBoundingClientRect().height)
    }
}



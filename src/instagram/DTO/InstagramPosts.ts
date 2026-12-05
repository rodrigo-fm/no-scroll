export class InstagramPosts {
    static #instance: InstagramPosts;

    feed: Element | null = null

    private constructor() {

    }

    public static get instance(): InstagramPosts {
        if (!InstagramPosts.#instance) InstagramPosts.#instance = new InstagramPosts();
        return InstagramPosts.#instance;
    }

    getLastPost = (): HTMLElement | null => {
        const articles: NodeListOf<HTMLElement> | null = this.feed?.querySelectorAll("article");
        return articles[articles.length - 1] ?? null;
    }
}
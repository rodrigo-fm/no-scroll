import {INSTAGRAM_POSTS_PER_PAGE, state, validPostURLRegex} from "../constants";
import {removeInstagramButton} from "../button";

export class InstagramPosts {
    static #instance: InstagramPosts;

    posts: Map<string, InstagramPost>
    private postPosition: number = 1
    private hasButton: boolean = false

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

    public appendPostsToMap(articlesList: NodeListOf<HTMLElement>) {
        const articles = Array.from(articlesList).filter((article) => {
            return article.getBoundingClientRect().height > 0
        })

        articles.forEach((article) => {
            const links = article.querySelectorAll('a')
            links.forEach((link) => {
                const key = link.href
                if (this.isValidPostURL(key) && !this.posts.has(key)) {
                    article.id = `feed-post--${this.postPosition}`
                    // if (this.postPosition > INSTAGRAM_POSTS_PER_PAGE) article.style.visibility = 'hidden'
                    this.postPosition++
                    this.posts.set(key, InstagramPost.fromHtmlArticle(article.id, key, article))
                } else if (this.posts.has(key)) {
                    article.id = this.posts.get(key)?.id ?? ""
                }
            })
            if (this.postPosition == INSTAGRAM_POSTS_PER_PAGE + 1 && !this.hasButton) {
                const button = document.createElement('button');
                button.textContent = 'Carregar mais postagens';

                button.addEventListener("click", () => {
                    state.maxPostsAllowed += INSTAGRAM_POSTS_PER_PAGE
                    button.remove()
                    this.hasButton = false
                });

                button.id = "load-more-posts-button"
                button.style.height = '60px';
                button.style.background = 'linear-gradient(135deg, #ff9a9e, #f06292)';
                button.style.color = '#ffffff';
                button.style.border = 'none';
                button.style.borderRadius = '8px';
                button.style.fontSize = '16px';
                button.style.cursor = 'pointer';
                article.insertAdjacentElement('afterend', button);
                this.hasButton = true
            }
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
    id: string;
    url: string;
    height: number;

    constructor(id: string, url: string, height: number) {
        this.id = id;
        this.url = url;
        this.height = height;
    }

    static fromHtmlArticle(id: string, link: string, article: Element): InstagramPost {
        return new InstagramPost(id, link, article.getBoundingClientRect().height)
    }
}



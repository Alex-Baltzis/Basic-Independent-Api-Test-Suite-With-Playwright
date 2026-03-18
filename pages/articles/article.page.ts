import { Page } from '@playwright/test';

export class ArticlesPage {
    private page: Page;

    // Define selectors
    private articleItem = '.article-item';

    constructor(page: Page) {
        this.page = page;
    }

    async navigateTo(baseURL: string): Promise<void> {
        await this.page.goto(`${baseURL}/articles`);
    }
}

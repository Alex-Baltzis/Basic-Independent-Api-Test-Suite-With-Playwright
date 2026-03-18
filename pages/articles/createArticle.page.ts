import { Page } from "@playwright/test";
import { AdminNavBar } from "../commonComponents/adminNavbar";
import { BasicPage } from "../basicPage.page";

export class CreateArticlePage extends BasicPage {
    url: string;
    navBar: AdminNavBar;

    constructor(page: Page, articleId?: string) {
        super(page);
        articleId ? this.url = `/admin/articles/${articleId}/edit` : this.url = '/admin/articles/create';
        this.navBar = new AdminNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
} 
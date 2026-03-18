import { Page } from "@playwright/test";
import { AdminNavBar } from "../commonComponents/adminNavbar";
import { BaseArticleListPage } from "./baseArticleListPage.page";

export class AdminArticlesListPage extends BaseArticleListPage {
    navBar: AdminNavBar;
    url: string = '/admin/articles';

    constructor(page: Page) {
        super(page);
        this.navBar = new AdminNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
} 
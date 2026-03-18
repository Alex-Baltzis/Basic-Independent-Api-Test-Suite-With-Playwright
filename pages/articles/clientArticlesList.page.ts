import { Page } from "@playwright/test";
import { ClientNavBar } from "../commonComponents/clientNavbar";
import { BaseArticleListPage } from "./baseArticleListPage.page";

export class ClientArticlesListPage extends BaseArticleListPage {
    navBar: ClientNavBar;
    url: string = '/articles';

    constructor(page: Page) {
        super(page);
        this.navBar = new ClientNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
} 
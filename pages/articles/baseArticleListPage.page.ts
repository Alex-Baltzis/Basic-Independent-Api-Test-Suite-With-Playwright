import { Page } from "@playwright/test";
import { BasicPage } from "../basicPage.page";

export class BaseArticleListPage extends BasicPage {
    url: string;

    constructor(page: Page) {
        super(page);
        this.url = '';
    }
} 
import { Page } from "@playwright/test";
import { AdminNavBar } from "./commonComponents/adminNavbarPoc";
import { BasicPage } from "./basicPage.page";

export class TranscriptsPage extends BasicPage {
    navBar: AdminNavBar;
    url: string = '/poc/admin/transcripts';

    constructor(page: Page) {
        super(page);
        this.navBar = new AdminNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
} 
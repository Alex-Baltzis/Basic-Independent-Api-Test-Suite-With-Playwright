import { Page } from "@playwright/test";
import { ClientNavBar } from "./commonComponents/clientNavbar";
import { BasicPage } from "./basicPage.page";

export class CookiePolicyPage extends BasicPage {
    navBar: ClientNavBar;
    url: string = '/cookie-policy';

    constructor(page: Page) {
        super(page);
        this.navBar = new ClientNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
}

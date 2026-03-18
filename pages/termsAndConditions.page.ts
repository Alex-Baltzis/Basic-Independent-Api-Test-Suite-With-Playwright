import { Page } from "@playwright/test";
import { ClientNavBar } from "./commonComponents/clientNavbar";
import { BasicPage } from "./basicPage.page";

export class TermsAndConditionsPage extends BasicPage {
    navBar: ClientNavBar;
    url: string = '/terms-of-use';

    constructor(page: Page) {
        super(page);
        this.navBar = new ClientNavBar(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }
}

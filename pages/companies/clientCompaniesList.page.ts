import { Page } from "@playwright/test";
import { ClientNavBar } from "../commonComponents/clientNavbar";
import { BaseCompanyListPage } from "./baseCompanyList.page";


export class ClientCompaniesListPage extends BaseCompanyListPage {

    navBar: ClientNavBar;
    url: string = '/companies';

    constructor(page: Page) {
        super(page);
        this.navBar = new ClientNavBar(this.page);
    }

    async assertNavBar() {
        await this.navBar.assertNavBar();
    }

}
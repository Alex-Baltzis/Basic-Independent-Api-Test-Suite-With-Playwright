import { Page } from '@playwright/test';
import { BasicPage } from '../basicPage.page';

export class BasicSearchResult extends BasicPage {

    // Define selectors
    protected companiesResults = '.companies';
    url: string = '';

    constructor(page: Page) {
        super(page);
    }

    async getCompaniesResult(): Promise<void> {
        await this.page.getByTitle(this.companiesResults);
    }
}

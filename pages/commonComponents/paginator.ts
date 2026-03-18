import { Page, Locator } from "@playwright/test";

export class Paginator {
    private paginator: Locator;
    private itemsPerPage: Locator;
    private pages: Locator;
    private previousPage: Locator;
    private nextPage: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.paginator = this.page.getByText('per page1')
        this.itemsPerPage = this.paginator.getByRole('combobox').filter({hasText: 'per page'})
        this.pages = this.paginator.getByRole('navigation')
        this.previousPage = this.pages.getByLabel('Go to previous page')
        this.nextPage = this.pages.getByLabel('Go to next page')
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------

    getItemsPerPage(number: 10 | 25 | 50): Locator {
        return this.page.getByRole('option', { name: `${number} per page`});
    }

    // -------------------------------------------------------------
    // -----------------------Functional Methods-----------------------
    // -------------------------------------------------------------

    async goToSpecificPage(pageNumber: number): Promise<void> {
        await this.pages.getByLabel(`Go to page ${pageNumber}`).click()
    }

    async goToPreviousPage(): Promise<void> {
        await this.previousPage.click()
    }

    async goToNextPage(): Promise<void> {
        await this.nextPage.click()
    }

    async selectItemsPerPage(items: 10 | 25 | 50): Promise<void> {
        await this.itemsPerPage.click()
        await this.getItemsPerPage(items).click()
    }
    
    

}
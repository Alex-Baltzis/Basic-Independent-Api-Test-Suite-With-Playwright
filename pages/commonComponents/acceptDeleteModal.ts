import { Page, Locator } from "@playwright/test";

export class AcceptDeleteModal {

    private modal: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.modal = this.page.getByRole('dialog')
    }

    
    async clickAcceptButton(): Promise<void> {
        await this.modal.locator('[class*= "MuiButton-containedPrimary"]').click()
    }


    async clickCancelButton(): Promise<void> {
        await this.modal.locator('[class*= "MuiButton-outlinedPrimary"]').click()
    }   
    
    
}
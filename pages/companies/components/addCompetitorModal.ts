import { Page, Locator } from '@playwright/test';

export class AddCompetitorModal {
    private page: Page;
    readonly modalContainer: Locator;
    readonly competitorNameInput: Locator;
    readonly sourceInput: Locator;
    readonly addButton: Locator;
    readonly cancelButton: Locator;
    readonly closeButton: Locator;


    constructor(page: Page) {
        this.page = page;
        // The modal is actually a MUI Drawer, not a Box
        this.modalContainer = this.page.locator('.MuiDrawer-paper').filter({ hasText: 'Add Competitor' });
        this.competitorNameInput = this.modalContainer.getByLabel('Competitor Name');
        this.sourceInput = this.modalContainer.getByLabel('Source');
        // Use the footer to find Add/Cancel buttons (avoids conflict with "Add Comment" button)
        const footer = this.modalContainer.getByTestId('footer-component');
        this.addButton = footer.getByRole('button', { name: 'Add', exact: true });
        this.cancelButton = footer.getByRole('button', { name: 'Cancel' });
        this.closeButton = this.modalContainer.getByTestId('CloseIcon');
    }

    async searchAndSelectCompetitor(name: string) {
        await this.competitorNameInput.fill(name);
        // Click the input again to trigger the dropdown to reappear after fill
        await this.competitorNameInput.click();
        // Wait for the autocomplete dropdown to appear before trying to click the option
        const listBox = this.page.getByRole('listbox');
        await listBox.waitFor({ state: 'visible' });
        await listBox.getByRole('option').filter({ hasText: name }).click();
    }

    async clickAdd() {
        // Scroll footer into view in case the drawer is tall
        await this.addButton.scrollIntoViewIfNeeded();
        await this.addButton.click();
    }

    async clickCancel() {
        await this.cancelButton.click();
    }

    async clickClose() {
        await this.closeButton.click();
    }
} 
import { expect, Page } from "@playwright/test";
import { AdminNavBar } from "../commonComponents/adminNavbar";
import { BasicPage } from "../basicPage.page";
import { ExpertAssociation, ExpertSeniority, ExpertStatus, mentionedCompanies } from "../../enums/transcript.enums";
import { CreateCompanyPage } from "../companies/createCompany.page";
import { AcceptDeleteModal } from "../commonComponents/acceptDeleteModal";
import logger from "../../logger";

export class CreateTranscriptPage extends BasicPage {
    url: string;
    navBar: AdminNavBar;
    private companyId: string;
    private modal: AcceptDeleteModal;


    constructor(page: Page, companyId?: string) {
        super(page);
        this.companyId = companyId || '';
        this.url = `/admin/transcripts/create?company=${this.companyId}`;
        this.navBar = new AdminNavBar(this.page);
        this.modal = new AcceptDeleteModal(this.page);
    }

    async assertNavBar(): Promise<void> {
        await this.navBar.assertNavBar();
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------

    getTranscriptBasics() {
        return this.page.locator('#basics');
    }

    getCompanyOfFocusInput() {
        return this.page.getByTestId('textfield-component').filter({hasText: 'Target Company'}).locator('input');
    }

    getEmployedInCompanyInput() {
        return this.page.getByTestId('textfield-component').filter({hasText: 'Employed In Company'}).locator('input');
    }

    getCompanyOfFocusItem(companyName: string) {
        return this.page.getByRole('option').filter({hasText: companyName})
    }

    getContentField() {
        return this.page.locator('#transcript-content, .rte__contentEditable, [data-lexical-editor="true"]').first();
    }

    getDateField() {
        return this.page.locator('input[placeholder="MMMM YYYY"], input[placeholder*="MMMM"], input[placeholder*="YYYY"]').first();
    }

    getExpertField() {
        return this.page.locator('input[placeholder*="expert"], input[placeholder*="Expert"], input[name*="expert"], input[name*="Expert"]').first();
    }

    getCreateButton() {
        return this.page.getByRole('button', { name: 'Create & Go to Company' });
    }

    getSaveButton() {
        return this.page.getByRole('button', { name: 'Save & Go to Company' });
    }

    getMentionedSection() {
        return this.page.locator('#mentioned');
    }

    getAddCompetitorButton() {
        return this.getMentionedSection().getByRole('button', { name: 'Add Competitor' });
    }

    getAddCustomerButton() {
        return this.getMentionedSection().getByRole('button', { name: 'Add Customer' });
    }

    getMentionedTabByText(text: mentionedCompanies) {
        return this.getMentionedSection().getByRole('tab', { name: text });
    }  

    getAddCompetitorCustomerArea() {
        return this.page.locator('[class*="MuiDrawer-paperAnchorRight"]');
    }

    getAddCompetitorCustomerInput() {
        return this.getAddCompetitorCustomerArea().getByLabel('company');
    }

    getCompanyMentionedById(id: string) {
        return this.getActiveMentionedTab().locator(`[href*="${id}"]`);
    }

    getCompanyMentionedByName(name: string) {
        return this.getMentionedSection().getByRole('link', { name: name });
    }

    getActiveMentionedTab() {
        return this.getMentionedSection().locator('[role*="tabpanel"]:not([hidden])')
    }

    getMentionedCompanyRowByName(name: string) {
        return this.getActiveMentionedTab().locator('.MuiBox-root')
                                           .filter({hasText: name})
                                           .first().getByRole('img')
    }

    getSameAsTargetCompanyCheckbox() {
        return this.page.getByRole('checkbox', { name: 'Same as target company' });
    }

    // -------------------------------------------------------------
    // -----------------------Click Methods-----------------------
    // -------------------------------------------------------------

    async clickAddCompetitorButton() {
        await this.getAddCompetitorButton().click();
    }

    async clickAddCustomerButton() {
        await this.getAddCustomerButton().click();
    }

    async clickAddCompetitorCustomerMentioned() {
        await this.getAddCompetitorCustomerArea().getByRole('button', { name: 'Add' }).click();
    }

    async clickCancelCompetitorCustomerMentioned() {
        await this.getAddCompetitorCustomerArea().getByRole('button', { name: 'Cancel' }).click();
    }

    async clickRemoveCompetitorCustomerMentioned() {
        await this.getAddCompetitorCustomerArea().getByRole('button', { name: 'Remove' }).click();
    }

    async clickExpertSeniority(seniority: ExpertSeniority) {
        await this.getTranscriptBasics().getByRole('button', { name: seniority }).click();
    }

    async clickExpertStatus(status: ExpertStatus) {
        await this.getTranscriptBasics().getByRole('button', { name: status }).click();
    }

    async clickExpertAssociation(association: ExpertAssociation) {
        await this.getTranscriptBasics().getByRole('button', { name: association }).click();
    }

    async clickCompanyMentionedById(id: string) {
        const {CreateCompanyPage} = require('../companies/createCompany.page');
        const newTab = await Promise.all([
            this.page.waitForEvent('popup'),
            this.getCompanyMentionedById(id).click()
        ])
        return new CreateCompanyPage(newTab[0], id);
    }

    async clickCompanyMentionedByName(name: string) {
        await this.getCompanyMentionedByName(name).click();
    }

    async clickMentionedTabByText(text: mentionedCompanies) {
        await this.getMentionedTabByText(text).click();
    }

    async clickMentionedCompanyRowByName(name: string) {
        await this.getMentionedCompanyRowByName(name).click();
    }


    // -------------------------------------------------------------
    // -----------------------Action Methods-----------------------
    // -------------------------------------------------------------

    async setCompanyOfFocus(companyName: string) {
        const companyOfFocusInput = await this.getCompanyOfFocusInput();
        await companyOfFocusInput.fill(companyName);
        await this.page.waitForTimeout(500);
        await this.getCompanyOfFocusItem(companyName).click();
        await companyOfFocusInput.blur();
    }

    async setEmployedInCompany(companyName: string) {
        const employedInCompanyInput = this.getEmployedInCompanyInput();
        await employedInCompanyInput.fill(companyName);
        await this.page.waitForTimeout(500);
        await this.getCompanyOfFocusItem(companyName).click();
        await employedInCompanyInput.blur();
    }

    async setSameAsTargetCompany(isSame: boolean) {
        const sameAsTargetCompanyCheckbox = this.getSameAsTargetCompanyCheckbox();
        const isChecked = await sameAsTargetCompanyCheckbox.isChecked();
        if (isSame !== isChecked) {
            await sameAsTargetCompanyCheckbox.click();
        }
    }

    async setContent(content: string) {
        const contentField = this.getContentField();
        if (await contentField.isVisible()) {
            // Click to focus the rich text editor
            await contentField.click();
            
            // Wait for the editor to be focused
            await this.page.waitForTimeout(500);
            
            // Clear any existing content using multiple methods
            await contentField.clear();
            
            // For Lexical editor, we might need to use different approaches
            try {
                // Method 1: Try fill first (works for most cases)
                await contentField.fill(content);
            } catch (error) {
                logger.debug('Fill failed, trying alternative methods');
                
                // Method 2: Try using keyboard commands
                await contentField.click();
                await this.page.keyboard.press('ControlOrMeta+A'); // Select all
                await this.page.keyboard.press('Delete'); // Delete selected
                await this.page.keyboard.type(content);
            }
            
            // Verify content was set
            const currentContent = await contentField.textContent();
            if (currentContent?.trim() !== content.trim()) {
                logger.debug('Content verification failed, trying innerHTML approach');
                
                // Method 3: Fallback to evaluate script for contenteditable
                await this.page.evaluate(
                    ({ selector, text }) => {
                        const element = document.querySelector(selector);
                        if (element) {
                            element.innerHTML = text;
                            // Trigger input event to notify the editor
                            element.dispatchEvent(new Event('input', { bubbles: true }));
                        }
                    },
                    { selector: '#transcript-content', text: content }
                );
            }
        }
    }

    async setDate(date: string) {
        const dateField = this.getDateField();
        if (await dateField.isVisible()) {
            // Clear the placeholder and fill with the date
            await dateField.click();
            await dateField.clear();
            await dateField.fill(date);
            
            // Wait for any dropdown/autocomplete to appear
            await this.page.waitForTimeout(500);
            
            // Try to select from dropdown if it appears
            const dateOption = this.page.locator(`li[role="option"]:has-text("${date}"), div[role="option"]:has-text("${date}")`, { hasText: date }).first();
            if (await dateOption.isVisible({ timeout: 2000 })) {
                await dateOption.click();
            } else {
                // If no dropdown, just press Enter to confirm
                await this.page.keyboard.press('Enter');
            }
        }
        await dateField.blur();
    }

    /**
     * Helper method to format date in MMMM YYYY format
     * @param month - Month name (e.g., "January", "February")
     * @param year - Year as string (e.g., "2024")
     * @returns Formatted date string
     */
    formatDate(month: string, year: string): string {
        return `${month} ${year}`;
    }

    async setExpert(expertName: string) {
        const expertField = this.getExpertField();
        if (await expertField.isVisible()) {
            // Clear any existing value and type the expert name to trigger the dropdown
            await expertField.clear();
            await expertField.fill(expertName);
            
            // Wait for the dropdown options to appear
            await this.page.waitForTimeout(1000); // Wait for dropdown to populate
            
            // Try multiple selectors for dropdown options
            const optionSelectors = [
                `li[role="option"]:has-text("${expertName}")`,
                `div[role="option"]:has-text("${expertName}")`,
                `[data-value="${expertName}"]`,
                `li:has-text("${expertName}")`,
                `div:has-text("${expertName}")`
            ];
            
            for (const selector of optionSelectors) {
                const option = this.page.locator(selector).first();
                if (await option.isVisible({ timeout: 2000 })) {
                    await option.click();
                    return; // Successfully selected, exit the method
                }
            }
            
            // If none of the above worked, try a more general approach
            logger.warn(`Warning: Could not find expert option "${expertName}" in dropdown, trying fallback approach`);
            
            // Press Enter to select the first option if it matches
            await this.page.keyboard.press('Enter');
        }
        await expertField.blur();
    }

    async addCompetitorMentioned(name: string) {
        await this.clickAddCompetitorButton();
        await this.searchAndSelectCompetitorCustomer(name);
        await this.clickAddCompetitorCustomerMentioned();
    }

    async addCustomerMentioned(name: string) {
        await this.clickAddCustomerButton();
        await this.searchAndSelectCompetitorCustomer(name);
        await this.clickAddCompetitorCustomerMentioned();
    }

    async removeCompanyMentioned(name: string) {
        await this.clickMentionedCompanyRowByName(name);
        await this.clickRemoveCompetitorCustomerMentioned();
        await this.modal.clickAcceptButton();
    }

    async searchAndSelectCompetitorCustomer(name: string) {
        await this.getAddCompetitorCustomerInput().fill(name);
        // Wait for the autocomplete dropdown to appear before trying to click the option
        const listBox = this.page.getByRole('listbox');
        await listBox.waitFor({ state: 'visible' });
        await listBox.getByRole('option').filter({ hasText: name }).click();
    }


    async clickCreateAndGoToCompany(companyId: string) {
        await this.getCreateButton().click();
        // Wait for navigation back to company page
        const {CreateCompanyPage} = require('../companies/createCompany.page');
        return new CreateCompanyPage(this.page, companyId);
    }

    async clickSaveAndGoToCompany(companyId: string): Promise<CreateCompanyPage> {
        await this.getSaveButton().click();
        // Wait for navigation back to company page
        const {CreateCompanyPage} = require('../companies/createCompany.page');
        return new CreateCompanyPage(this.page, companyId);
    }

    async waitForPageLoad() {
        await this.page.waitForURL(/.*\/admin\/transcripts\/create\?company=.*/);
    }

    // -------------------------------------------------------------
    // -----------------------Assertion Methods-----------------------
    // -------------------------------------------------------------

    async assertCompanyMentionedByName(name: string, isVisible: boolean = true) {
        this.assertElementVisible(this.getCompanyMentionedByName(name), isVisible);
    }

    async assertTabNumber(tab: mentionedCompanies, number: number) {
        const tabNumber = this.getMentionedTabByText(tab).locator('span').first();
        await expect(tabNumber).toHaveText(number.toString());
    }
} 
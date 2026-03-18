import { Page, Locator } from "@playwright/test";
import { financialInputs, companyStatus, 
         chipFilters, andOrButtons, minMaxFilters } from '../../../enums/companyFilter.enums';


export class CompanyFilters {
    private filterSection: Locator;
    private revenueFilterSection: Locator;
    private ebitdaFilterSection: Locator;
    private fteFilterSection: Locator;
    private applyFiltersButton: Locator;
    private resetAllButton: Locator;
    private treeMenuItem: Locator;
    private autoCompleteMenuIetem: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.filterSection = this.page.locator('div[class*="MuiDrawer-paperAnchorLeft"]')
        this.treeMenuItem = this.page.locator('div[class*="MuiTreeItem-content"]')
        this.autoCompleteMenuIetem = this.page.locator('[data-testid="menu-item-component"]')
        this.revenueFilterSection = this.filterSection.getByText('Revenue AmountFrom$mTo$mANDOR')
        this.ebitdaFilterSection = this.filterSection.getByText('EBITDA AmountFrom$mTo$mANDOR')
        this.fteFilterSection = this.filterSection.getByText('FTEs CountFromFTEsToFTEsANDORFTEs YoYFrom%To%')
        this.applyFiltersButton = this.filterSection.getByRole('button', {name: 'Apply Filters'})
        this.resetAllButton = this.filterSection.getByRole('button', {name: 'Reset All'})
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------

    getIndustryTreeMenuItemCheckbox(industry: string): Locator {
        return this.treeMenuItem.filter({hasText: industry}).nth(0).locator('[type="checkbox"]')
    }

    getHqMenuItemCheckbox(hq: string): Locator {
        return this.treeMenuItem.filter({hasText: hq}).locator('[type="checkbox"]')
    }

    getOwnershipMenuItemCheckbox(ownership: string): Locator {
        return this.autoCompleteMenuIetem.filter({hasText: ownership}).locator('[type="checkbox"]')
    }

    getCompanyStatusRadioByName(status: companyStatus): Locator {
        return this.filterSection.getByRole('radio', {name: status})
    }

    getAutoCompleteInputByName(filter: chipFilters): Locator {
        return this.filterSection.locator('[data-testid="textfield-component"]')
                                 .filter({hasText: filter})
                                 .locator('input');
    }

    getMinFilterByName(filter: financialInputs): Locator {
        return this.filterSection.getByText(`${filter}F`).locator('[data-testid="textfield-component"]')
                                 .getByPlaceholder('Min')
    }

    getMaxFilterByName(filter: financialInputs): Locator {
        return this.filterSection.getByText(`${filter}F`).locator('[data-testid="textfield-component"]')
                                 .getByPlaceholder('Max')
    }

    getAndOrButtons(section: minMaxFilters, btn: andOrButtons, nth = 0): Locator {
        const matching = {'Revenue': this.revenueFilterSection,
                        'EBITDA': this.ebitdaFilterSection,
                        'FTEs': this.fteFilterSection}
        return matching[section].getByRole('button', {name: btn}).nth(nth)
    }

    // ------------------------------------------------------------
    // -------------------------- Click --------------------------
    // ------------------------------------------------------------

    async clickApplyFiltersButton(): Promise<void> {
        await this.applyFiltersButton.click();
    }

    async clickResetAllButton(): Promise<void> {
        await this.resetAllButton.click();
    }

    async clickAndOrButtons(section: minMaxFilters, btn: andOrButtons, nth = 0): Promise<void> {
        await this.getAndOrButtons(section, btn, nth).click();
    }

    async clickCompanyStatusRadio(status: companyStatus): Promise<void> {
        await this.getCompanyStatusRadioByName(status).click();
    }

    async clickIndustryTreeMenuItemCheckbox(industry: string): Promise<void> {
        await this.getIndustryTreeMenuItemCheckbox(industry).click();
    }

    async clickHqMenuItemCheckbox(hq: string): Promise<void> {
        await this.getHqMenuItemCheckbox(hq).click();
    }

    async clickOwnershipMenuItemCheckbox(ownership: string): Promise<void> {
        await this.getOwnershipMenuItemCheckbox(ownership).click();
    }

    // ------------------------------------------------------------
    // -------------------------- Set text --------------------------
    // ------------------------------------------------------------

    async setTextInAutoCompleteInput(filterName: chipFilters, filter: string): Promise<void> {
        const filterInput = this.getAutoCompleteInputByName(filterName);
        await filterInput.click();
        await filterInput.fill(filter);
    }
    
    async setTextInMinFilter(filter_section: financialInputs, filter: string): Promise<void> {
        const filterInput = this.getMinFilterByName(filter_section);
        await filterInput.fill(filter);
    }

    async setTextInMaxFilter(filter_section: financialInputs, filter: string): Promise<void> {
        const filterInput = this.getMaxFilterByName(filter_section);
        await filterInput.fill(filter);
    }

    // ------------------------------------------------------------
    // -------------------------- Set Filters --------------------------
    // ------------------------------------------------------------

    async setIndustryFilter(industries: string[]): Promise<void> {
        for (const industry of industries) {
            await this.setTextInAutoCompleteInput(chipFilters.Industry, industry);
            await this.clickIndustryTreeMenuItemCheckbox(industry);
        }
        await this.page.keyboard.press('Escape');
    }

    async setHqFilter(hqs: string[]): Promise<void> {
        for (const hq of hqs) {
            await this.setTextInAutoCompleteInput(chipFilters.HQ, hq);
            await this.clickHqMenuItemCheckbox(hq);
        }
        await this.page.keyboard.press('Escape');
    }

    async setOwnershipFilter(ownerships: string[]): Promise<void> {
        for (const ownership of ownerships) {
            await this.setTextInAutoCompleteInput(chipFilters.Ownership, ownership);
            await this.clickOwnershipMenuItemCheckbox(ownership);
        }
        await this.page.keyboard.press('Escape');
    }
}


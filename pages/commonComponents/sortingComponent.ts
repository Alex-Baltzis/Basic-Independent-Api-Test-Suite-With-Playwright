import { Page, Locator } from "@playwright/test";
import { sortOptions, sortDirection } from "../../enums/companyFilter.enums";

export class SortingComponent {
    sortingSelector: Locator;
    sortingArrows: Locator;
    sortingSection: Locator;
    expertVerifiedCheckbox: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.sortingSection = this.page.locator('#layout-header')
        this.sortingSelector = this.sortingSection.locator('[class*=MuiFormControl]').filter({hasText: 'Sort by'})
        this.sortingArrows = this.sortingSection.getByRole('group')
        this.expertVerifiedCheckbox = this.sortingSection.getByRole('checkbox')
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------

    getSortOptions(option: sortOptions) {
        return this.page.getByRole('option', { name: option, exact: true  });
    }

    getSortArrow(option: sortDirection) {
        return this.sortingArrows.locator(`button[value="${option}"]`)
    }

    // -------------------------------------------------------------
    // -----------------------Sorting Methods-----------------------
    // -------------------------------------------------------------

    async SortByOption(option: sortOptions): Promise<void> {
        await this.sortingSelector.click();
        await this.getSortOptions(option).click();
    }

    async SortByOrder(order: sortDirection): Promise<void> {
        await this.getSortArrow(order).click();
    }

    async clickExpertVerifiedCheckbox(): Promise<void> {
        await this.expertVerifiedCheckbox.click();
    }
}
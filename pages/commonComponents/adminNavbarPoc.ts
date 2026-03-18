import { Page, Locator, expect } from "@playwright/test";
import { AdminCompaniesListPage } from "../companies/adminCompaniesList.page";

export class AdminNavBar {
    private wholeNavBar: Locator;
    private navBarSearch: Locator;
    myAccount: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.wholeNavBar = page.getByRole('navigation');
        this.navBarSearch = this.wholeNavBar.locator('input');
        this.myAccount = this.wholeNavBar.getByRole('button', { name: 'My Account' })
    }

    getNavBarTab(buttonName: string) {
        return this.wholeNavBar.getByText(buttonName, {exact: true});
    }

    getNavBarTabListItem(list_item: string) {
        return this.wholeNavBar.locator('.dropdown-item').filter({ hasText: list_item });
    }

    async clickOnNavBarTranscripts() {
        await this.getNavBarTab("Transcripts").click();
        // import and return the TranscriptsListPage
        // const { CompaniesListPage } = await import("../pages/user/companies_list.page");
        // return new CompaniesListPage(this.page);
    }

    async clickOnNavBarArticles() {
        await this.getNavBarTab("Articles").click();
        // No current use for that
    }

    async clickOnNavBarListItems(list: string, item: string) {
        await this.getNavBarTab(list).click();
        await this.getNavBarTabListItem(item).click();
    }

    async clickOnNavBarCompanies() {
        this.clickOnNavBarListItems("Business entities", "Companies")
        // import and return the CompaniesListPage
        return new AdminCompaniesListPage(this.page);
    }

    async clickOnNavBarIndustries() {
        this.clickOnNavBarListItems("Business entities", "Industries")
        // import and return the IndustriesListPage
    }

    async clickOnNavBarMarkets() {
        this.clickOnNavBarListItems("Business entities", "Markets")
        // import and return the MarketsListPage
    }

    async clickOnNavBarInvestors() {
        this.clickOnNavBarListItems("Business entities", "Investors")
        // import and return the InvestorsListPage
    }

    async clickOnNavBarLocations() {
        this.clickOnNavBarListItems("Business entities", "Locations")
        // import and return the LocationsListPage
    }

    async clickOnNavBarThemes() {
        this.clickOnNavBarListItems("Business entities", "Themes")
        // import and return the ThemesListPage
    }

    async clickOnNavBarExperts() {
        this.clickOnNavBarListItems("Individuals", "Experts")
        // import and return the ExpertsListPage
    }

    async clickOnNavBarOriginUsers() {
        this.clickOnNavBarListItems("Individuals", "Origin Users")
        // import and return the OriginUsersListPage
    }

    async clickOnNavBarProfile() {
        this.clickOnNavBarListItems("Individuals", "Profile")
        // import and return the ProfilePage
    }

    async clickOnNavBarLogout() {
        this.clickOnNavBarListItems("Individuals", "Logout")
        // import and return the LoginPage
    }

    async searchInNavbar(search_term: string) {
        await this.navBarSearch.fill(search_term);
    }

    async submitSearchInNavbar() {
        await this.navBarSearch.press('Enter');
    }

    async clearSearchInNavbar() {
        await this.navBarSearch.fill('');
    }

    async assertNavBar() {
        await expect(this.wholeNavBar).toBeVisible({timeout: 3000});
    }
}

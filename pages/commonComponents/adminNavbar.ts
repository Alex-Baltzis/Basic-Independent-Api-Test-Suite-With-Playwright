import { Page, Locator, expect } from "@playwright/test";
import { TranscriptsPage } from "../transcripts.page";
import { AdminArticlesListPage } from "../articles/adminArticlesList.page";
import { AdminCompaniesListPage } from "../companies/adminCompaniesList.page";
import { IndustriesPage } from "../industries.page";
import { MarketsPage } from "../markets.page";
import { InvestorsPage } from "../investors.page";
import { LocationsPage } from "../locations.page";
import { ThemesPage } from "../themes.page";
import { ExpertsPage } from "../experts.page";
import { UsersPage } from "../users.page";
import { LoginPage } from "../login.page";
import { AdminSearchResults } from "../searchResults/adminSearchResults.page";

export class AdminNavBar {
    private wholeNavBar: Locator;
    private navBarSearch: Locator;
    myAccount: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.wholeNavBar = page.getByRole('banner');
        this.navBarSearch = this.wholeNavBar.locator('input');
        this.myAccount = this.wholeNavBar.getByRole('button', { name: 'My Account' })
    }

    getNavBarTab(buttonName: string): Locator {
        return this.wholeNavBar.getByText(buttonName);
    }

    getNavBarTabListItem(list_item: string): Locator {
        return this.page.getByRole('menuitem', { name: list_item })
    }

    async clickOnNavBarTranscripts(): Promise<TranscriptsPage> {
        await this.getNavBarTab("Transcripts").click();
        return new TranscriptsPage(this.page);
    }

    async clickOnNavBarArticlesAdmin(): Promise<AdminArticlesListPage> {
        await this.getNavBarTab("Articles").click();
        return new AdminArticlesListPage(this.page);
    }

    async clickOnNavBarListItems(list: string, item: string): Promise<void> {
    await this.getNavBarTab(list).click();
        await this.getNavBarTabListItem(item).click();
    }

    async clickOnNavBarCompanies(): Promise<AdminCompaniesListPage> {
        await this.clickOnNavBarListItems("Business entities", "Companies")
        return new AdminCompaniesListPage(this.page);
    }

    async clickOnNavBarIndustries(): Promise<IndustriesPage> {
        await this.clickOnNavBarListItems("Business entities", "Industries")
        return new IndustriesPage(this.page);
    }

    async clickOnNavBarMarkets(): Promise<MarketsPage> {
        await this.clickOnNavBarListItems("Business entities", "Markets")
        return new MarketsPage(this.page);
    }

    async clickOnNavBarInvestors(): Promise<InvestorsPage> {
        await this.clickOnNavBarListItems("Business entities", "Investors")
        return new InvestorsPage(this.page);
    }

    async clickOnNavBarLocations(): Promise<LocationsPage> {
        await this.clickOnNavBarListItems("Business entities", "Locations")
        return new LocationsPage(this.page);
    }

    async clickOnNavBarThemes(): Promise<ThemesPage> {
        await this.clickOnNavBarListItems("Business entities", "Themes")
        return new ThemesPage(this.page);
    }

    async clickOnNavBarExperts(): Promise<ExpertsPage> {
        await this.clickOnNavBarListItems("Individuals", "Experts")
        return new ExpertsPage(this.page);
    }

    async clickOnNavBarOriginUsers(): Promise<UsersPage> {
        await this.clickOnNavBarListItems("Individuals", "Origin Users")
        return new UsersPage(this.page);
    }

    async clickOnNavBarLogout(): Promise<LoginPage> {
        await this.clickOnNavBarListItems("My Account", "Logout")
        return new LoginPage(this.page);
    }

    async searchInNavbar(search_term: string): Promise<AdminSearchResults> {
        await this.navBarSearch.fill(search_term);
        await this.submitSearchInNavbar();
        return new AdminSearchResults(this.page);
    }

    async submitSearchInNavbar(): Promise<void> {
        await this.navBarSearch.press('Enter');
    }

    async clearSearchInNavbar(): Promise<void> {
        await this.navBarSearch.fill('');
    }

    async assertNavBar(): Promise<void> {
        await expect(this.wholeNavBar).toBeVisible({timeout: 3000});
    }
}

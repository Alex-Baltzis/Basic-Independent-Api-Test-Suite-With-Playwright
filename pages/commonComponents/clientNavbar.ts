import { Page, Locator, expect } from "@playwright/test";
import { ClientArticlesListPage } from "../articles/clientArticlesList.page";
import { ClientCompaniesListPage } from "../companies/clientCompaniesList.page";
import { UserPreferencesPage } from "../userPreferences.page";
import { LoginPage } from "../login.page";
import { TermsAndConditionsPage } from "../termsAndConditions.page";
import { PlatformDisclaimerPage } from "../platformDisclaimer.page";
import { PrivacyPolicyPage } from "../privacyPolicy.page";
import { CookiePolicyPage } from "../cookiePolicy.page";
import { ClientSearchResults } from "../searchResults/clientSearchResults.page";

export class ClientNavBar {
    private wholeNavBar: Locator;
    private navBarSearch: Locator;
    private personIcon: Locator;
    
    constructor(private page: Page) {
        this.page = page;
        this.wholeNavBar = this.page.getByRole('banner');
        this.navBarSearch = this.wholeNavBar.locator('input');
        this.personIcon = this.wholeNavBar.locator('[data-testid="PersonIcon"]')
    }

    getNavBarTab(buttonName: string): Locator {
        return this.wholeNavBar.getByRole('tab', { name: buttonName })
    }

    getAccountMenuItem(itemName: string): Locator {
        return this.page.getByRole('menuitem', { name: itemName })
    }

    async clickOnNavBarArticles(): Promise<ClientArticlesListPage> {
        await this.getNavBarTab("Articles").click();
        return new ClientArticlesListPage(this.page);
    }

    async clickOnNavBarCompanies(): Promise<ClientCompaniesListPage> {
        await this.getNavBarTab("Companies").click();
        return new ClientCompaniesListPage(this.page);
    }

    async clickOnUserPreferences(): Promise<UserPreferencesPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Profile & Preferences').click();
        return new UserPreferencesPage(this.page);
    }

    async clickOnLogout(): Promise<LoginPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Logout').click();
        return new LoginPage(this.page);
    }

    async clickOnTermsAndConditions(): Promise<TermsAndConditionsPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Terms And Conditions').click();
        return new TermsAndConditionsPage(this.page);
    }

    async clickOnPlatformDisclaimer(): Promise<PlatformDisclaimerPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Platform Disclaimer').click();
        return new PlatformDisclaimerPage(this.page);
    }

    async clickOnPrivacyPolicy(): Promise<PrivacyPolicyPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Privacy Policy').click();
        return new PrivacyPolicyPage(this.page);
    }
    
    async clickOnCookiePolicy(): Promise<CookiePolicyPage> {
        await this.personIcon.click();
        await this.getAccountMenuItem('Cookie Policy').click();
        return new CookiePolicyPage(this.page);
    }

    async searchInNavbar(search_term: string): Promise<ClientSearchResults> {
        await this.navBarSearch.fill(search_term);
        await this.submitSearchInNavbar()
        return new ClientSearchResults(this.page);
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

import { Page, Browser, BrowserContext } from '@playwright/test';
import { LoginPage } from './login.page';
import { AdminCompaniesListPage } from './companies/adminCompaniesList.page';
import { MailCatcherHelper } from '../utils/mailcatcherHelper';
import { CreateCompanyPage } from './companies/createCompany.page';
import { IndustriesPage } from './industries.page';
import { MarketsPage } from './markets.page';
import { InvestorsPage } from './investors.page';
import { LocationsPage } from './locations.page';
import { ThemesPage } from './themes.page';
import { ExpertsPage } from './experts.page';
import { UsersPage } from './users.page';
import { TranscriptsPage } from './transcripts.page';
import { AdminArticlesListPage } from './articles/adminArticlesList.page';
import { UserPreferencesPage } from './userPreferences.page';
import { ClientArticlesListPage } from './articles/clientArticlesList.page';
import { ClientCompaniesListPage } from './companies/clientCompaniesList.page';
import { CompanyPage } from './companies/company.page';
import { CreateTranscriptPage } from './transcripts/createTranscript.page';
import { EditTranscriptPage } from './transcripts/editTranscriptPage';
import { ClientTranscriptPage } from './transcripts/clientTranscript.page';
import { CompanyPageRedesign } from './companies/company.page.redesign';
/**
 * PageManager class to manage all page objects
 * This class provides a centralized way to access all page objects
 */
export class PageManager {
    public page: Page;
    public browser: Browser;
    public context: BrowserContext;
    
    // MailCatcher helper
    private _mailCatcher: MailCatcherHelper | null = null;

    constructor(page: Page, browser: Browser, context: BrowserContext) {
        this.page = page;
        this.browser = browser;
        this.context = context;
    }

    /**
     * Gets the MailCatcher helper instance, initializing it if needed
     * This provides lazy initialization to avoid creating it unless required
     */
    get mailCatcher(): MailCatcherHelper {
        if (!this._mailCatcher) {
            throw new Error('MailCatcher not initialized. Call initMailCatcher() first.');
        }
        return this._mailCatcher;
    }

    public async initMailCatcher(): Promise<void> {
        if (!this._mailCatcher) {
            this._mailCatcher = new MailCatcherHelper();
            await this._mailCatcher.initApiContext();
        }
    }

    async navigateTo(url: string): Promise<void> {
        await this.page.goto(url);
    }

    async navigateToCompany(companyId: string): Promise<CompanyPage> {
        const companyPage = new CompanyPage(this.page, companyId);
        await this.page.goto(companyPage.url, { waitUntil: 'networkidle' });
        return companyPage;
    }

    async navigateToCompanyRedesign(companyId: string): Promise<CompanyPageRedesign> {
        const redesignPage = new CompanyPageRedesign(this.page, companyId);
        await this.page.goto(redesignPage.url, { waitUntil: 'networkidle' });
        return redesignPage;
    }

    async navigateToEditCompany(companyId: string): Promise<CreateCompanyPage> {
        const companyEditPage = new CreateCompanyPage(this.page, companyId);
        await this.page.goto(companyEditPage.url, { waitUntil: 'networkidle' });
        return companyEditPage;
    }

    async navigateToCreateTranscript(companyId: string = ''): Promise<CreateTranscriptPage> {
        const createTranscriptPage = new CreateTranscriptPage(this.page, companyId);
        await this.page.goto(createTranscriptPage.url, { waitUntil: 'networkidle' });
        return createTranscriptPage;
    }

    async navigateToEditTranscript(transcriptId: string): Promise<EditTranscriptPage> {
        const editTranscriptPage = new EditTranscriptPage(this.page, transcriptId);
        await this.page.goto(editTranscriptPage.url, { waitUntil: 'networkidle' });
        return editTranscriptPage;
    }

    async navigateToTranscript(transcriptId: string): Promise<ClientTranscriptPage> {
        const transcriptPage = new ClientTranscriptPage(this.page, transcriptId);
        await this.page.goto(transcriptPage.url, { waitUntil: 'networkidle' });
        return transcriptPage;
    }

    async navigateToLogin(): Promise<LoginPage> {
        const loginPage = new LoginPage(this.page);
        await this.page.goto(loginPage.url, { waitUntil: 'networkidle' });
        return loginPage;
    }

    async navigateToAdminArticlesList(): Promise<AdminArticlesListPage> {
        const articlesListPage = new AdminArticlesListPage(this.page);
        await this.page.goto(articlesListPage.url, { waitUntil: 'networkidle' });
        return articlesListPage;
    }

    async navigateToClientArticlesList(): Promise<ClientArticlesListPage> {
        const articlesListPage = new ClientArticlesListPage(this.page);
        await this.page.goto(articlesListPage.url, { waitUntil: 'networkidle' });
        return articlesListPage;
    }

    async navigateToCompanyListingClient(): Promise<ClientCompaniesListPage> {
        const companyListingPage = new ClientCompaniesListPage(this.page);
        await this.page.goto(companyListingPage.url, { waitUntil: 'networkidle' });
        return companyListingPage;
    }

    async navigateToCompanyListingAdmin(): Promise<AdminCompaniesListPage> {
        const companyListingPage = new AdminCompaniesListPage(this.page);
        await this.page.goto(companyListingPage.url, { waitUntil: 'networkidle' });
        return companyListingPage;
    }

    async navigateToIndustries(): Promise<IndustriesPage> {
        const industriesPage = new IndustriesPage(this.page);
        await this.page.goto(industriesPage.url, { waitUntil: 'networkidle' });
        return industriesPage;
    }

    async navigateToMarkets(): Promise<MarketsPage> {
        const marketsPage = new MarketsPage(this.page);
        await this.page.goto(marketsPage.url, { waitUntil: 'networkidle' });
        return marketsPage;
    }

    async navigateToInvestors(): Promise<InvestorsPage> {
        const investorsPage = new InvestorsPage(this.page);
        await this.page.goto(investorsPage.url, { waitUntil: 'networkidle' });
        return investorsPage;
    }

    async navigateToLocations(): Promise<LocationsPage> {
        const locationsPage = new LocationsPage(this.page);
        await this.page.goto(locationsPage.url, { waitUntil: 'networkidle' });
        return locationsPage;
    }

    async navigateToThemes(): Promise<ThemesPage> {
        const themesPage = new ThemesPage(this.page);
        await this.page.goto(themesPage.url, { waitUntil: 'networkidle' });
        return themesPage;
    }

    async navigateToExperts(): Promise<ExpertsPage> {
        const expertsPage = new ExpertsPage(this.page);
        await this.page.goto(expertsPage.url, { waitUntil: 'networkidle' });
        return expertsPage;
    }

    async navigateToUsers(): Promise<UsersPage> {
        const usersPage = new UsersPage(this.page);
        await this.page.goto(usersPage.url, { waitUntil: 'networkidle' });
        return usersPage;
    }

    async navigateToTranscripts(): Promise<TranscriptsPage> {
        const transcriptsPage = new TranscriptsPage(this.page);
        await this.page.goto(transcriptsPage.url, { waitUntil: 'networkidle' });
        return transcriptsPage;
    }

    async navigateToUserPreferences(): Promise<UserPreferencesPage> {
        const userPreferencesPage = new UserPreferencesPage(this.page);
        await this.page.goto(userPreferencesPage.url, { waitUntil: 'networkidle' });
        return userPreferencesPage;
    }

    async getPageTitle(): Promise<string> {
        return await this.page.title();
    }

    async takeScreenshot(name: string): Promise<void> {
        await this.page.screenshot({ path: `./screenshots/${name}.png` });
    }

    async waitForNavigation(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
    }

    async close(): Promise<void> {
        await this.browser.close();
    }
} 
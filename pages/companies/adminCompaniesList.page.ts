import { Page, expect, Locator } from "@playwright/test";
import { AdminNavBar } from "../commonComponents/adminNavbar";
import { BaseCompanyListPage } from "./baseCompanyList.page";
import { CreateCompanyPage } from "./createCompany.page"; 
import { Company } from "../../test-data/factories/companiesFactory";


export class AdminCompaniesListPage extends BaseCompanyListPage {

    private createCompanyButton: Locator;
    private createCompanyPresentation: Locator;
    private createCompanyName: Locator;
    private createCompanyLinkedin: Locator;
    private createCompanySubmit: Locator;
    private createCompanyCancel: Locator;
    navBar: AdminNavBar;
    url: string = '/admin/companies';

    constructor(page: Page) {
        super(page);
        this.createCompanyButton = this.page.getByRole('button', {name: 'Create Company' });
        this.createCompanyPresentation = this.page.locator('div[role="presentation"][data-testid="modal-component"]');
        this.createCompanyName = this.createCompanyPresentation.getByPlaceholder('e.g. Acme Company');
        this.createCompanyLinkedin = this.createCompanyPresentation.getByPlaceholder('e.g. https://www.linkedin.com');
        this.createCompanySubmit = this.createCompanyPresentation.getByRole('button', {name: 'Create Company'});
        this.createCompanyCancel = this.createCompanyPresentation.getByRole('button', {name: 'Cancel'});
        this.navBar = new AdminNavBar(this.page);
    }

    // Company creation
    async clickCreateCompany(): Promise<void> {
        await this.createCompanyButton.focus();
        await this.createCompanyButton.click();
        await this.waitForLoadState('networkidle');
    }

    async fillCreateCompanyName(name: string): Promise<void> {
        await this.createCompanyPresentation.waitFor({state: 'visible'});
        await this.createCompanyName.fill(name);
    }

    async fillCreateCompanyLinkedin(linkedin: string): Promise<void> {
        await this.createCompanyPresentation.waitFor({state: 'visible'});
        await this.createCompanyLinkedin.fill(linkedin);
    }

    async clickCreateCompanySubmit(company?: Company): Promise<CreateCompanyPage> {
        await this.createCompanyPresentation.waitFor({state: 'visible'});
        await this.createCompanySubmit.click();
        await this.waitForLoadState('networkidle');
        const companyId = await this.getCompanyIdFromUrl();
        const editCompanyPage = new CreateCompanyPage(this.page, companyId);
        await editCompanyPage.assertElementVisible(editCompanyPage.getDescriptionTextarea());
        if (company) {
            company.setId(companyId);
        }
        return editCompanyPage;
    }

    async getCompanyIdFromUrl(): Promise<string> {
        await expect(this.page).toHaveURL(/\/edit$/);
        const url = await this.getPageUrl();
        const companyId: string = url.split('/').at(-2) ?? '';
        return companyId;
    }

    async clickCreateCompanyCancel(): Promise<void> {
        await this.createCompanyPresentation.waitFor({state: 'visible'});
        await this.createCompanyCancel.click();
    }

    // Assertion methods
    async assertCompanyExists(nameOrId: string): Promise<void> {
        try {
            const companyById = this.getCompanyById(nameOrId);
            if (await companyById.count() > 0) {
                expect(await companyById.isVisible()).toBeTruthy();
                return;
            }
        } catch {
            // If not found by ID, try by name
            const companyByName = this.getCompanyByName(nameOrId);
            expect(await companyByName.count()).toBeGreaterThan(0);
        }
    }

    async assertCompanyData(companyId: string, field: string, expectedValue: string): Promise<void> {
        const fieldLocator = this.getCompanyFieldLocator(companyId, field);
        const fieldLocatorText = await fieldLocator.textContent();
        expect(fieldLocatorText).toContain(expectedValue);
    }

    async assertCompanyName(companyId: string, expectedValue: string): Promise<void> {
        const actualValue = await this.getCompanyNameValue(companyId);
        expect(actualValue).toContain(expectedValue);
    }

    async assertIndustry(companyId: string, expectedValue: string): Promise<void> {
        const actualValue = await this.getIndustryValue(companyId);
        expect(actualValue).toContain(expectedValue);
    }

    async assertHQ(companyId: string, expectedValue: string): Promise<void> {
        const actualValue = await this.getHQValue(companyId);
        expect(actualValue).toContain(expectedValue);
    }

    async assertOwnership(companyId: string, expectedValue: string): Promise<void> {
        const actualValue = await this.getOwnershipValue(companyId);
        expect(actualValue).toContain(expectedValue);
    }

    async assertInvestors(companyId: string, expectedValue: string): Promise<void> {
        const actualValue = await this.getInvestorsValue(companyId);
        expect(actualValue).toContain(expectedValue);
    }

    async assertExpertEnrichedCompany(companyId: string, isEnriched: boolean = true): Promise<void> {
        if (isEnriched) {
            await expect(this.getCompanyEnrichedTag(companyId)).toBeVisible();
        }
        else {
            await this.assertCompanyExists(companyId);
            await expect(this.getCompanyEnrichedTag(companyId)).not.toBeVisible();
        }
    }

    async assertNavBar() {
        await this.navBar.assertNavBar();
    }

}
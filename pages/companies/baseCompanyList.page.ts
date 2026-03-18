import { Page, expect, Locator } from "@playwright/test";
import { CompanyFilters } from "./components/CompanyFilters";
import { SortingComponent } from "../commonComponents/sortingComponent";
import { Company } from "../../test-data/factories/companiesFactory";
import { BasicPage } from "../basicPage.page";

export class BaseCompanyListPage extends BasicPage {
    
    protected companyTable: Locator;
    protected companySection: Locator;
    filters: CompanyFilters;
    sortingComponent: SortingComponent;
    url: string = '';

    constructor(page: Page) {
        super(page);
        this.companyTable= this.page.locator('main section');
        this.companySection = this.page.locator('section:has(img)');
        this.filters = new CompanyFilters(this.page);
        this.sortingComponent = new SortingComponent(this.page);
    }

    getCompanyById(companyId: string): Locator {
        return this.companyTable.locator(`a[href*="/companies/${companyId}"]:has(h4)`);
    }

    getCompanyByName(companyName: string): Locator {
        return this.companyTable.getByRole(`link`, {name: companyName, exact:true});
    }

    getCompanyLogo(companyName: string): Locator {
        return this.companyTable.getByRole(`link`, {name: companyName}).locator(`img`);
    }

    getCompanySectionById(companyId: string): Locator {
        return this.page.locator(`section:has(a[href*="/companies/${companyId}"]:has(img))`);
    }

    getCompanyEnrichedTag(companyId: string): Locator {
        return this.getCompanySectionById(companyId).getByAltText('Verified');
    }

    getCompanyFieldLocator(companyId: string, field: string): Locator {
        const selectors: Record<string, string> = {
            "Company Name": "h4",
            "Industry": ".industry",
            "HQ": ".hq",
            "Ownership": ".ownership",
            "Investors": ".investors",
            "Revenue": ".revenue",
            "EBI": ".ebi",
          };
        const fieldSelector = selectors[field];
        if (!fieldSelector) throw new Error(`Unknown field: ${field}`); 
        const companySection = this.getCompanySectionById(companyId);
        switch(field) {
            case "Company Name":
                return companySection.locator('h4');
            case "Industry":
                return companySection.locator('p:has-text("Industry") ~ div span').first();
            case "HQ":
                return companySection.locator('div:has(span:has-text("HQ")) ~ div span').first(); // value in second column
            case "Ownership":
                return companySection.locator('div:has(span:has-text("OWNERSHIP")) ~ div span').first();
            case "Investors":
                return companySection.locator('div:has(span:has-text("INVESTORS")) ~ div p');
            default:
                throw new Error(`Unknown field: ${field}`);
        }
    }

    // Action methods
    async clickOnCompany(nameOrId: string): Promise<void> {
        // Try to find by ID first, then by name
        try {
            const companyById = this.getCompanyById(nameOrId);
            if (await companyById.count() > 0) {
                await companyById.click();
                return;
            }
        } catch {
            // If not found by ID, try by name
            const companyByName = this.getCompanyByName(nameOrId);
            await companyByName.click();
        }
        await this.waitForLoadState('networkidle');
    }

    // Get Values 
    async getCompanyNameValue(companyId: string): Promise<string> {
        const text = await this.getCompanyFieldLocator(companyId, 'Company Name').textContent();
        return text || '';
    }

    async getIndustryValue(companyId: string): Promise<string> {
        const text = await this.getCompanyFieldLocator(companyId, 'Industry').textContent();
        return text || '';
    }

    async getHQValue(companyId: string): Promise<string> {
        const text = await this.getCompanyFieldLocator(companyId, 'HQ').textContent();
        return text || '';
    }

    async getOwnershipValue(companyId: string): Promise<string> {
        const text = await this.getCompanyFieldLocator(companyId, 'Ownership').textContent();
        return text || '';
    }

    async getInvestorsValue(companyId: string): Promise<string> {
        const text = await this.getCompanyFieldLocator(companyId, 'Investors').textContent();
        return text || '';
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
            await expect(this.getCompanyEnrichedTag(companyId)).toBeVisible({timeout: 5000});
        }
        else {
            await this.assertCompanyExists(companyId);
            await expect(this.getCompanyEnrichedTag(companyId)).not.toBeVisible({timeout: 5000});
        }
    }

    /**
     * Assert that the desired companies are listed
     * @param expectedCompanies: The companies to be listed
     * @param exactMatch: if true then the expected companies should be the only ones displayed and in the correct order
     */
    async assertListedCompanies(expectedCompanies: Company[],  exactMatch: boolean = true): Promise<void> {
        await this.retry(async () => {
        // Get all company list items
        const companySections: Locator[] = await this.companySection.all();

        if (exactMatch) {
            // Assert that the number of companies is correct
            await expect(companySections.length).toBe(expectedCompanies.length);

            for (let i = 0; i < companySections.length; i++) {
                const company = companySections[i];
                const companyName = await company.locator('h4').textContent();
                const trimmedCompanyName = companyName?.trim();
                expect(trimmedCompanyName).toBe(expectedCompanies[i].name);
            }
        }
        else {
            for (const company of expectedCompanies) {
                this.assertCompanyData(company.getId(), 'Company Name', company.name);
            }
        }


        })
    }

    // -------------------------------------------------------------
    // -----------------------  Generic methods  -----------------------
    // -------------------------------------------------------------

    async getPageUrl() : Promise<string>{
        return this.page.url();
    }
} 
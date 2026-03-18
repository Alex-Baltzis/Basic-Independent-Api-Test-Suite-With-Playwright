import { Page, expect, Locator } from "@playwright/test";
import { LocalNavigator } from "../commonComponents/localNavigator";
import { BasicPage } from "../basicPage.page";
import { competitorField, bs_sections, sections, requestServices, sourceTypes, businessModelSections } from "../../enums/company.enums";
import { ownershipStake } from "../../enums/company.enums";
import { HeadcountLocationComponent } from "../commonComponents/headcountLocation.component";
import { ClientTranscriptPage } from "../transcripts/clientTranscript.page";
import { TranscriptFactory } from "../../test-data/factories/transcriptFactory";
import logger from "../../logger";

/**
 * Page object for company details page
 */
export class CompanyPage extends BasicPage {
    private companyId: string;
    private localNavigator: LocalNavigator;
    public headcountLocation: HeadcountLocationComponent;
    private yearAndSourceDiv: Locator;
    private sourceIcon: Locator;
    private growthReviewContent: Locator;
    private productsAndServicesContent: Locator;
    private sourcesTabs: Locator;
    private sourcesPanel: Locator;
    private competitorsTable: Locator;
    private popoverSource: Locator;
    private companyHeader: Locator;
    private companyIndustry: Locator;
    private companyName: Locator;
    private companyUrl: Locator;
    private investorsTooltip: Locator;
    private backToEditButton: Locator;
    url: string;


    constructor(page: Page, companyId: string) {
        super(page);
        this.companyId = companyId;
        this.url = `companies/${companyId}`;
        this.localNavigator = new LocalNavigator(page);
        this.yearAndSourceDiv = this.page.locator("[type='default']")
        this.sourceIcon = this.page.getByTestId('InfoIcon')
        this.popoverSource = this.page.locator('.MuiPopover-paper')
        this.growthReviewContent = this.getBusinessModelSections('Growth Review')
                                       .locator('+p')
        this.productsAndServicesContent = this.getBusinessModelSections('Products and Services')
                                              .locator('+div')
        this.sourcesTabs = this.getSectionById(sections.SOURCES_SECTION).getByRole('tablist')
        this.sourcesPanel = this.getSectionById(sections.SOURCES_SECTION).getByRole('tabpanel')
        this.competitorsTable = this.getSectionById(sections.COMPETITION).filter({ hasText: 'Competition' })
        
        this.companyHeader = this.page.locator('#layout-header')
        this.companyName = this.companyHeader.getByRole('heading')
        this.companyUrl = this.companyHeader.getByRole('link').filter({ has: this.page.locator('svg[name="Globe"]') })
        this.companyIndustry = this.companyHeader.getByText('Industry').locator('+div')
        this.investorsTooltip = this.page.getByRole('tooltip', {name: 'Investors'})
        this.headcountLocation = new HeadcountLocationComponent(page);
        this.backToEditButton = this.page.getByRole('button', { name: 'Back to Edit' });
    }

    getCompanyName(): Locator {
        return this.companyName;
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------
    
    getSectionById(section_id: sections): Locator {
        return this.page.locator(`#${section_id}`)
    }

    getBusinessSnapshotSection(title: bs_sections): Locator {
        return this.getSectionById(sections.PANEL_INTRO).locator(`[data-test-id="${title}"]`)

    }

    getDescription(): Locator {
        return this.getSectionById(sections.PANEL_INTRO).locator('div')
                                                        .filter({hasText: 'COMPANY DESCRIPTION'})
                                                        .last()
                                                        .locator('p')
    }

    getSearchBarHeader(): Locator {
        return this.page.locator('header').nth(0)
    }

    getSourceListItemByTitle(title: string): Locator {
        return this.sourcesPanel.getByRole('listitem')
                                .filter({hasText: title})
    }

    getYearIndicator(year: number): Locator {
        const headcountSection = this.page.locator('p[aria-label="Headcount Location"]').locator('..');
        return headcountSection.locator(`[role="button"]:has-text("'${year}")`);
    }

    getFinancialAmountMargin(section: bs_sections, amount: string): Locator {
        return this.getBusinessSnapshotSection(section).getByText(`${amount}`)
    }

    getBusinessModelSubSections(subSection: businessModelSections): Locator {
        return this.getSectionById(sections.PANEL_INTRO).locator(`[data-test-id="subsection-${subSection}"]`)
    }

    getBusinessModelSections(section: string): Locator {
        return this.getSectionById(sections.PANEL_INTRO).getByRole('heading', {name: section})
    }

    getBusinessModelSubSectionsContent(subsection: businessModelSections): Locator {
        return this.getBusinessModelSubSections(subsection).locator('p').last()
    }

    getInvestorPercentage(percentage: ownershipStake): Locator {
        return this.getBusinessSnapshotSection(bs_sections.INVESTORS).getByLabel(`${percentage} Owner`)
    }

    getInvestorYear(): Locator {
        return this.getBusinessSnapshotSection(bs_sections.INVESTORS).locator("[type='default']")
    }

    getOwnerYear(): Locator {
        return this.getBusinessSnapshotSection(bs_sections.OWNER).locator("[type='default']")
    }

    getSpecificProdAndServiceContent(prodTitle: string): Locator {
        const prodTitleLowerDashes = prodTitle.split(' ').join('-').toLowerCase()
        return this.productsAndServicesContent.locator(`[data-test-id="subsection-${prodTitleLowerDashes}"]`)
                                              .locator('p').last()
    }

    getSectionSourcesFooter(section: sections): Locator {
        return this.getSectionById(section).locator('cite')
    }

    getSpecificSourceFromSectionFooter(section: sections, source: string): Locator {
        return this.getSectionSourcesFooter(section).getByRole('link').filter({hasText: source})
    }

    getAdditionalServicesButton(service: requestServices): Locator {
        return this.page.getByRole('button').filter({hasText: service})
    }

    getCustomerSubSection(subsection: string): Locator {
        return this.getSectionById(sections.CUSTOMERS_SECTION)
                         .locator(`[data-test-id="${subsection}"]`)
    }

    getCustomerSubSectionContent(subsection: string): Locator {
        return this.getCustomerSubSection(subsection).locator('div').last().locator('p')
    }

    getCustomerSubSectionTag(subsection: string): Locator {
        return this.getCustomerSubSection(subsection).getByTestId('label')
    }

    getCustomersCompaniesTable(): Locator {
        return this.getSectionById(sections.CUSTOMERS_SECTION).locator('.MuiDataGrid-root');
    }

    getSourceTabs(tab: 'All' | 'Transcripts' | 'Links'): Locator {
        return this.sourcesTabs.getByText(tab)
    }

    getSourcable(sourcable: string): Locator {
        return this.sourcesPanel.locator('[class*="MuiListItem-root"]')
                                .filter({has: this.page.getByText(sourcable, {exact: true})})
    }

    getCompanyRow(companyId: string): Locator {
        return this.competitorsTable.locator(`div[data-id="${companyId}"]`);
    }

    getCompetitorRowByName(name: string): Locator {
        return this.competitorsTable.getByRole('row', { name: name });
    }

    getCompetitorDraftLabelByName(name: string): Locator {
        return this.getCompetitorRowByName(name).getByTestId('label').filter({ hasText: 'Draft' });
    }

    getCompetitorsSpecificCell(companyId: string, field: competitorField): Locator {
        return this.getCompanyRow(companyId).locator(`div[data-field=${field}]`)
    }

    /**
     * Gets the investors drop-down element
     * It should be paired with a locator that will narrow down where the element lives
     * E.g. in the Business Model section or in a specific cell in the competitors table
     * @returns Locator for the investors drop-down element
     */
    getInvestorsDropDownElement(): Locator {
        return this.page.locator('div').filter({ has: this.page.getByTestId('ChevronArrowDownIcon')}).last()
    }

    // -------------------------------------------------------------
    // -----------------------   Click Events ----------------------
    // -------------------------------------------------------------

    async clickOnBackToEditButton(): Promise<void> {
        return await this.backToEditButton.click();
    }

    async clickOnAdditionalServicesButton(service: requestServices): Promise<void> {
        return await this.getAdditionalServicesButton(service).click()
    }

    async clickOnSpecificSourceFromSectionFooter(section: sections, source: string): Promise<void> {
        return await this.getSpecificSourceFromSectionFooter(section, source).click()
    }

    async clickOnSourceTab(tab: sourceTypes): Promise<void> {
        return await this.getSourceTabs(tab).click()
    }

    async clickOnViewTranscript(transcriptTitle: string, transcriptId: string): Promise<ClientTranscriptPage> {
        try {
        const viewTranscriptButton = this.getSourceListItemByTitle(transcriptTitle).getByRole('link')
        const [newTab] = await Promise.all([
            this.page.waitForEvent('popup'),
            viewTranscriptButton.click()
        ]);

        const transcriptPage = new ClientTranscriptPage(newTab, transcriptId);
        await transcriptPage.waitForLoadState('load');
        return transcriptPage;
        } catch (error) {
            logger.error(`Error navigating to transcript by clicking on view transcript: ${error}`);
            throw error;
        }
    }

    /**
     * Clicks on a source popover
     * @param parentLocator - Parent element containing the source icon
     * @param hasSource - Whether this source exists and should be clicked
     * @returns Promise resolving after click (if hasSource is true)
     */
    async clickOnPopoverSource(parentLocator: Locator, hasSource: boolean): Promise<void> {   
        return await parentLocator.locator(this.sourceIcon).click()
        if (hasSource){
            return await this.popoverSource.click()
        }
    }

    async clickOnBusinessModelInvestors(): Promise<void> {
        return await this.getSectionById(sections.PANEL_INTRO).locator(this.investorsTooltip)
                                                .locator('svg')
                                                .click()
    }

    async clickOnCompetitorsTableInvestors(companyId: string): Promise<void> {
        return await this.getCompetitorsSpecificCell(companyId, competitorField.OWNERSHIP).locator(this.investorsTooltip)
                                                                                    .locator('svg')
                                                                                    .click()
    }

    async clickLocalNavigatorItem(item: string): Promise<void> {
        return await this.localNavigator.clickLocalNavigatorItem(item);
    }

    getCustomerRowByName(name: string): Locator {
        return this.getCustomerRows().filter({ hasText: name }).first();
    }

    /** Link element inside the row */
    private getCustomerLink(row: Locator): Locator {
        return row.locator('div[data-field="name"] a');
    }

    async clickCustomerRowByName(name: string, customerId: string): Promise<CompanyPage> {
        const row = this.getCustomerRowByName(name);
        const link = this.getCustomerLink(row);

        const [newPage] = await Promise.all([
            this.page.waitForEvent('popup'),
            link.click()
        ]);

        return new CompanyPage(newPage, customerId);
    }
    
      getCustomerRows(): Locator {
        return this.getCustomersCompaniesTable().locator('div[role="row"][data-id]');
      }

    // -------------------------------------------------------------
    // -----------------------   Assert Data ----------------------
    // -------------------------------------------------------------

    async assertCompanyName(name: string): Promise<void> {
        await expect(this.companyName).toHaveText(name)
    }

    async assertCompanyUrl(url: string): Promise<void> {
        await expect(this.companyUrl).toHaveAttribute('href', url)
    }

    async assertCompanyIndustry(industry: string): Promise<void> {
        await expect(this.companyIndustry).toHaveText(industry)
    }

    async assertDescription(description: string): Promise<void> {
        await expect(this.getDescription()).toHaveText(description)
    }

    async assertBusinessSnapshotData(section: bs_sections, data: string): Promise<void> {
        await expect(this.getBusinessSnapshotSection(section)).toContainText(data)
    }

    async assertBusinessModelSubSections(subsection: businessModelSections, content: string): Promise<void> {
        await expect(this.getBusinessModelSubSectionsContent(subsection)).toHaveText(content)
    }

    async assertInvestorPercentage(percentage: ownershipStake, visible: boolean = true): Promise<void> {
        await this.assertElementVisible(this.getInvestorPercentage(percentage), visible)
    }

    async assertInvestorYear(year: string): Promise<void> {
        await expect(this.getInvestorYear()).toHaveText(`’${year.slice(-2)}`)
    }

    async assertOwnerYear(year: string): Promise<void> {
        await expect(this.getOwnerYear()).toHaveText(`’${year.slice(-2)}`)
    }

    async assertGrowthReviewContent(content: string): Promise<void> {
        await expect(this.growthReviewContent).toHaveText(content)
    }

    async assertProductsAndServicesContent(productTitle: string, content: string): Promise<void> {
        await expect(this.getSpecificProdAndServiceContent(productTitle)).toHaveText(content)
    }

    async assertCustomerSubSection(subsection: string, content: string): Promise<void> {
        await expect(this.getCustomerSubSectionContent(subsection)).toHaveText(content)
    }

    async assertCustomerSubSectionTag(subsection: string, tag: string): Promise<void> {
        await expect(this.getCustomerSubSectionTag(subsection)).toHaveText(tag)
    }

    async assertCompetitorsTable(companyId: string, field: competitorField, content: string): Promise<void> {
        await expect(this.getCompetitorsSpecificCell(companyId, field)).toHaveText(content)
    }

}


import { Page, expect, Locator } from "@playwright/test";
import { LocalNavigator } from "../commonComponents/localNavigator";
import { BasicPage } from "../basicPage.page";
import { editSections, ownership_types, customer_sub_section_titles, financial_types,
         range_inputs, scale_types, company_basics_input_names, date_formats,
         investor_percentage_types, financial_format_types, customer_sub_section_test_id } from "../../enums/createCompany.enums";
import { CompanyPage } from "./company.page";
import { companyStatus } from "../../enums/companyFilter.enums";
import { businessModelSections, sections } from "../../enums/company.enums";
import { AddCompetitorModal } from "./components/addCompetitorModal";
import { ownershipStake } from "../../enums/company.enums";
import logger from "../../logger";
/**
 * Page object for company details page
 */
export class CreateCompanyPage extends BasicPage {
    /** Company ID being viewed */
    private companyId: string;
    /** Navigation component instance */
    private localNavigator: LocalNavigator;
    /** Ownership sub section */
    private ownershipSubSection: Locator;
    /** MUI tree item */
    private muiTreeItem: Locator;
    /** Modal */
    private modal: Locator;
    /** Accept modal */
    private acceptModal: Locator;
    /** Cancel modal */
    private cancelModal: Locator;
    /** Draft tag */
    private draftTag: Locator;
    /** Page URL */
    url: string;

    /** Page for preview locators */
    previewPage: CompanyPage;
    public addCompetitorModal: AddCompetitorModal;

    

    /**
     * Creates an instance of CompanyPage
     * @param page - Playwright page
     * @param companyId - ID of the company to display
     */
    constructor(page: Page, companyId: string) {
        super(page);
        this.companyId = companyId;
        this.url = `/admin/companies/${companyId}/edit`;
        this.localNavigator = new LocalNavigator(page);

        this.ownershipSubSection = this.page.locator('div').filter({has: this.page.locator('>h2')})
                                                           .filter({hasText: 'Ownership'})
        this.muiTreeItem = this.page.getByRole('treeitem')
        this.modal = this.page.getByRole('dialog')
        this.acceptModal = this.modal.locator('[class*= "MuiButton-containedPrimary"]')
        this.cancelModal = this.modal.locator('[class*= "MuiButton-outlinedPrimary"]')
        this.draftTag = this.page.locator('[class*="SmoothieTag"]')
        this.previewPage = new CompanyPage(this.page, companyId);
        this.addCompetitorModal = new AddCompetitorModal(this.page);
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------
    
    getSectionById(section_id: editSections) {
        return this.page.locator(`#${section_id}`)
    }

    getCompanyName() {
        return this.getSectionById(editSections.LAYOUT_HEADER).locator('h1')
    }

    getCompetitorsTable() {
        return this.getSectionById(editSections.COMPETITORS);
    }

    getCompetitorRows() {
        return this.getCompetitorsTable().locator('.MuiStack-root > div:has(a[href*="/edit"])');
    }

    getCustomerRows() {
        return this.getActiveTabPanel(editSections.CUSTOMERS).locator('.MuiStack-root > div:has(a[href*="/edit"])');
    }


    getChipComponentByText(text: string) {
        return this.page.getByTestId('chip-component').filter({hasText: text})
    }

    getXIconOfChipComponent(text: string) {
        return this.getChipComponentByText(text).locator('svg')
    }


    /**
     * Gets a form section by its name
     * Almost all fields of the page can be found with this locator provided the name is correct
     * It should be used in combination with other locators to narrow down the results
     * @param name - Name of the form section, The title above the field E.g. "Company Name"
     * @returns Locator for the form section
     */
    getFormSectionByName(name: string) {
        return this.page.locator('[class*="MuiFormControl-root"]').filter({hasText: name})
    }

    getFormFinancialsSectionByName(name: string) {
        const yearSection = this.page.locator('[data-test-id="financials-0"]').getByRole('textbox', {name: name})
        return yearSection
    }

    getFinancialYearTab(year: string) {
        return this.getTabByName(editSections.FINANCIALS, year)
    }

    async clickFinancialYearTab(year: string) {
        await this.clickTabByName(editSections.FINANCIALS, year)
    }


    getDescriptionTextarea() {
        return this.page.locator('#description')
    }

    getOwnershipSourceInput() {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Source'))
                                       .first()
                                       .locator('input')
    }

    getInvestorNameInput(investor_order: number) {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Investor name')
                                       .nth(investor_order))
                                       .locator('input')
    }

    getInvestorDateFormat(investor_order: number) {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Select date')
                                       .nth(investor_order))
                                       .getByRole('combobox')
    }

    getInvestorDateInput(investor_order: number) {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Select date')
                                       .nth(investor_order))
                                       .getByRole('textbox')
    }

    getInvestorSourceInput(investor_order: number) {
        return this.ownershipSubSection.locator('[class*="MuiBox-root"]').filter({hasText: 'Investors (Optional)'})
                                       .locator(this.getFormSectionByName('Source')
                                       .nth(investor_order))
                                       .locator('input')
    }

    getOwnerNameInput() {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Owner name'))
                                       .locator('input')
    }

    getOwnerDateFormat() {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Select date'))
                                       .getByRole('combobox')
    }

    getOwnerDateInput() {
        return this.ownershipSubSection.locator(this.getFormSectionByName('Select date'))
                                       .getByRole('textbox')
    }

    getOwnerSourceInput() {
        return this.ownershipSubSection.locator('[class*="MuiBox-root"]').filter({hasText: 'Owner (Optional)'})
                                       .locator(this.getFormSectionByName('Source'))
                                       .locator('input')
    }

    getInvestorPercentageButtonGroup(investor_order: number, percentage: ownershipStake) {
        return this.ownershipSubSection.getByRole('group')
                                       .nth(investor_order)
                                       .getByRole('button', {name: percentage})
    }

    getAddButtonByName(name: string) {
        return this.page.getByRole('button', {name: `Add ${name}`}).first()
    }

    getAddButtonByText(name: string) {
        return this.page.getByRole('button', {textContent: `Add ${name}`}).first()
    }

    getRemoveButtonByName(name: string) {
        return this.page.getByRole('button', {name: `Remove ${name}`})
    }

    getMuiTreeItemByExactName(name: string) {
        return this.muiTreeItem.getByText(name, {exact: true})
    }

    getMuiTreeItemByName(name: string) {
        return this.page.getByRole('treeitem', {name: name})
    }

    getPnsDescriptioByOrder(order: number) {
        return this.page.locator(`#pns_description-${order}`)
    }

    getActiveTabPanel(section: editSections) {
        return this.getSectionById(section).locator('[role*="tabpanel"]:not([hidden])')
    }

    getTabByName(section: editSections, tabname: string) {
        return this.getSectionById(section).getByRole('tab').filter({hasText: tabname})
    }

    getSourcableByName(name: string): Locator {
        return this.getActiveTabPanel(editSections.SOURCES).getByRole('listitem')
                                                .filter({has: this.page.getByText(name, {exact:true})})
    }

    getFinancialYearInput() {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(this.getFormSectionByName('Year')
                                                   .locator('input'))
    }

    getFinancialsSingleInput(financial_type: financial_types) {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(this.getFormSectionByName(financial_type)
                                                   .getByPlaceholder('e.g.'))
    }

    getFinancialsRangeInput(financial_type: financial_types, range_input: range_inputs) {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(`[class*="MuiBox-root"]:has-text("${financial_type}")`)
                                                          .filter({has: this.getFormSectionByName('from')})
                                                          .filter({has: this.getFormSectionByName('to')})
                                                          .last()
                                                          .locator(this.getFormSectionByName(range_input)
                                                          .getByPlaceholder('e.g.'))
    }

    getFinancialsFormat(financial_type: financial_types) {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(this.getFormSectionByName(financial_type)
                                                          .getByRole('combobox'))
    }

    getRevenueSourcesInput() {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(this.getFormSectionByName('Source').nth(0)
                                                          .locator('input'))
    }

    getEbitdaSourcesInput() {
        return this.getActiveTabPanel(editSections.FINANCIALS).locator(this.getFormSectionByName('Source').nth(1)
                                                          .locator('input'))
    }

    getGeoMixYearInput() {
        return this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.getFormSectionByName('Year')
                                                              .locator('input'))
    }

    getGeoMixFtesInput() {
        return this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.getFormSectionByName('Total FTEs')
                                                              .locator('input'))
    }
    
    getGeoMixFtesSourcesInput() {
        return this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.getFormSectionByName('Source')
                                                              .locator('input'))
    }

    getGeoMixLocationInput(order: number) {
        return this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.getFormSectionByName('Location'))
                                                              .nth(order)
                                                              .locator('input')
    }

    getGeoMixFtesOfLocationInput(order: number) {
        return this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.getFormSectionByName('FTEs'))
                                                              .nth(1 + order)
                                                              .locator('input')
    }

    get headcountLocation() {
        return this.previewPage.headcountLocation;
    }

    getBusinessSlicesArea() {
        return this.getSectionById(editSections.BUSINESS_SNAPSHOT).getByRole('heading', {name: 'Business Slices'})
                                                              .locator('+div')
    }

    getBusinessSlicesAreaInput() {
        return this.getBusinessSlicesArea().getByRole('textbox')
    }

    getProductServicesArea() {
        return this.getSectionById(editSections.BUSINESS_SNAPSHOT).locator(`[data-test-id="${businessModelSections.PNS}"]`)
    }

    getProductNameInput(order: number) {
        return this.getProductServicesArea().locator(this.getFormSectionByName('Product/Offering Name')
                                            .nth(order))
                                            .locator('input')
    }

    getProductDescriptionInput(order: number) {
        return this.getProductServicesArea().locator(this.getFormSectionByName('Product/Offering Description')
                                            .nth(order))
                                            .getByRole('textbox')
    }

    getProductSourcesInput(order: number) {
        return this.getProductServicesArea().locator(this.getFormSectionByName('Source')
                                            .nth(order))
                                            .locator('input')
    }

    getGrowthReviewArea() {
        return this.getSectionById(editSections.BUSINESS_SNAPSHOT).locator(`[data-test-id="${businessModelSections.GROWTH_REVIEW}"]`)
    }
    
    getGrowthReviewAreaInput() {
        return this.getGrowthReviewArea().getByRole('textbox')
    }

    getGrowthReviewSourcesInput() {
        return this.getGrowthReviewArea().locator(this.getFormSectionByName('Source'))
                                          .locator('input')
    }

    getPricingAndMarketAreaByName(name: businessModelSections) {
        return this.getSectionById(editSections.BUSINESS_SNAPSHOT).locator(`[data-test-id="${name}"]`)
    }

    getPricingAndMarketAreaInput(name: businessModelSections) {
        return this.getPricingAndMarketAreaByName(name).getByRole('textbox')
    }

    getPricingAndMarketAreaSourcesInput(name: businessModelSections) {
        return this.getPricingAndMarketAreaByName(name).locator(this.getFormSectionByName('Source'))
                                                       .locator('input')
    }

    getBusinessSlicesPreviewArea() {
        return this.getSectionById(editSections.BUSINESS_SNAPSHOT).getByText('Preview', {exact: true})
                                                              .locator('+div')
    }

    getCustomerSubSectionByName(name: customer_sub_section_test_id) {
        return this.getSectionById(editSections.CUSTOMERS).locator(`[data-test-id="${name}"]`);
    }

    getCustomerSubSectionInput(name: customer_sub_section_test_id) {
        return this.getCustomerSubSectionByName(name).getByRole('textbox')
    }

    getCustomCustomerSubSection(order: number) {
        return this.getSectionById(editSections.CUSTOMERS).locator('[class*= "MuiBox-root"]')
                                                      .filter({has: this.page.locator('>button:has-text("Remove Subsection")')})
                                                      .nth(order)
    }

    getCustomCustomerSubSectionRemoveButton(order: number) {
        return this.getCustomCustomerSubSection(order).locator(this.getRemoveButtonByName('Subsection'))
    }

    getCustomCustomerSubSectionTitleInput(order: number) {
        return this.getCustomCustomerSubSection(order).locator(this.getFormSectionByName('Subsection Title').locator('input'))
    }

    getCustomCustomerSubSectionDataInput(order: number) {
        return this.getCustomCustomerSubSection(order).locator(`[name='customer-data${order}']`)
    }

    getCustomCustomerSubSectionScaleButton(order: number, scale: scale_types) {
        return this.getCustomCustomerSubSection(order).getByRole('button', { name: scale })
    }

    getCustomCustomerSubSectionSourceInput(order: number) {
        return this.getCustomCustomerSubSection(order).locator(this.getFormSectionByName('Source').locator('input'))
    }

    getCustomCustomerSubSectionLowIsGoodCheckbox(order: number) {
        return this.getCustomCustomerSubSection(order).getByRole('checkbox')
    }

    getToastMessage(text: string) {
        return this.page.getByRole('alert').filter({hasText: text}).last()
    }

    getCompanyBasicsFormSectionInput(name: company_basics_input_names) {
        return this.getSectionById(editSections.COMPANY_BASICS).locator(this.getFormSectionByName(name))
                                                           .locator('input')
    }

    getPublishedTag() {
        return this.page.locator('[class*="MuiChip-label"]').filter({hasText: 'Published'})
    }

    getPublishedStatusWithIcon() {
        return this.page.locator('[data-testid="CheckCircleIcon"] >> .. >> span[data-testid="label"]', {hasText: 'Published'})
    }

    getPublishedDraftTag(text: string) {
        return this.getSectionById(editSections.LAYOUT_HEADER).locator('.SmoothieTag').getByText(text)
    }

    getCompetitorRowByName(name: string): Locator {
        return this.getCompetitorRows().filter({ hasText: name }).first();
    }

    getCustomerRowByName(name: string): Locator {
        return this.getCustomerRows().filter({ hasText: name }).first();
    }

    // -------------------------------------------------------------
    // -----------------------   Click Events ----------------------
    // -------------------------------------------------------------

    async clickRemoveInvestor(investor_order: number) {
        await this.ownershipSubSection.locator(this.getRemoveButtonByName('Investor')
                                       .nth(investor_order))
                                       .click()
    }

    async clickRemoveOwner() {
        await this.ownershipSubSection.locator(this.getRemoveButtonByName('Owner'))
                                       .click()
    }

    async clickAddInvestor() {
        await this.getAddButtonByName('Investor').click()
    }

    async clickAddOwner() {
        await this.getAddButtonByName('Owner').click()
    }

    async clickAddLink() {
        await this.getSectionById(editSections.SOURCES).locator(this.getAddButtonByName('Link')).click()
    }

    async clickAddTranscript() {
        await this.getSectionById(editSections.SOURCES).locator(this.getAddButtonByName('Transcript')).click()
        const { CreateTranscriptPage } = require('../transcripts/createTranscript.page');
        const createTranscriptPage = new CreateTranscriptPage(this.page, '');
        await createTranscriptPage.waitForPageLoad();
        return createTranscriptPage;
    }

    async clickTabByName(section: editSections, tabname: string) {
        await this.getTabByName(section, tabname).click()
    }

    async clickSourcableByName(name: string) {
        await this.getSourcableByName(name).getByText(name, {exact: true}).click()
    }

    async clickEditSourcableByName(name: string) {
        await this.getSourcableByName(name).getByTestId('FormatEditIcon').click()
    }

    async clickDeleteSourcableByName(name: string) {
        await this.getSourcableByName(name).getByTestId('BinIcon').click()
    }

    async clickAddLocation() {
        await this.getSectionById(editSections.GEOGRAPHIC_MIX).locator(this.getAddButtonByName('Location')).click()
    }

    async clickAddGeoMixYear() {
        await this.getSectionById(editSections.GEOGRAPHIC_MIX).locator(this.getAddButtonByName('Year')).click()
    }

    async clickAddFinancialYear() {
        await this.getSectionById(editSections.FINANCIALS).locator(this.getAddButtonByText('Year')).click()
    }

    async clickRemoveGeoMixYear() {
        await this.getSectionById(editSections.GEOGRAPHIC_MIX).locator(this.getRemoveButtonByName('Year')).click()
    }

    async clickRemoveFinancialYear() {
        await this.getActiveTabPanel(editSections.FINANCIALS).getByTestId('BinIcon').click()
    }

    async clickRemoveGeoMixLocation(order: number) {
        await this.getActiveTabPanel(editSections.GEOGRAPHIC_MIX).locator(this.page.getByTestId('BinIcon')).nth(order).click()
    }

    async clickCheckAndPreviewSlices() {
        await this.getBusinessSlicesArea().locator(this.page.getByRole('button', {name: 'Check & Preview'})).click()
    }

    async clickDeleteSlices() {
        await this.getBusinessSlicesArea().locator(this.page.getByRole('button', {name: 'Delete'})).click()
    }

    async clickAddProductOffering() {
        await this.getProductServicesArea().locator(this.getAddButtonByName('product/offering'))
                                                             .first()
                                                             .click()
    }

    async clickRemoveProductOffering(order: number) {
        await this.getProductServicesArea().locator(this.getRemoveButtonByName('product/offering'))
                                                             .nth(order)
                                                             .click()
    }

    async clickAddCustomerSubSection(name: customer_sub_section_test_id) {
        await this.getCustomerSubSectionByName(name).locator(this.getAddButtonByName('Subsection')).click()
    }

    async clickCustomCustomerSubSectionScaleButton(order: number, scale: scale_types) {
        await this.getCustomCustomerSubSectionScaleButton(order, scale).click()
    }

    async clickRemoveCustomerSubSection(order: number) {
        await this.getCustomCustomerSubSectionRemoveButton(order).click()
    }

    async clickLowIsGoodCheckbox(order: number) {
        await this.getCustomCustomerSubSectionLowIsGoodCheckbox(order).click()
    }

    async focusOnCompetitorsTable() {
        await this.getCompetitorsTable().scrollIntoViewIfNeeded();
    }

    async clickAddCompetitor() {
        await this.getSectionById(editSections.COMPETITORS).locator(this.getAddButtonByName('competitor')).first().click()
    }

    async clickCompetitorByName(name: string): Promise<void> {
        await this.getCompetitorRowByName(name).getByRole('link').click();
    }

    async clickDeleteCompetitorByName(name: string): Promise<void> {
        await this.getCompetitorRowByName(name).getByTestId('BinIcon').click();
    }

    async clickMoveCompetitorUpByName(name: string): Promise<void> {
        await this.getCompetitorRowByName(name).getByTestId('ArrowUpIcon').click();
    }

    async clickMoveCompetitorDownByName(name: string): Promise<void> {
        await this.getCompetitorRowByName(name).getByTestId('ArrowDownIcon').click();
    }

    async clickCustomerRowByName(name: string, customerId: string): Promise<CreateCompanyPage> {
        const newTab = await Promise.all([
            this.page.waitForEvent('popup'),
            this.getCustomerRowByName(name).getByRole('link').click()
        ])
        const customerPage = new CreateCompanyPage(newTab[0], customerId);
        await customerPage.waitForLoadState('load');
        return customerPage;
    }

    async clickDeleteCustomerRowByName(name: string): Promise<void> {
        await this.getCustomerRowByName(name).getByTestId('BinIcon').click();
    }

    async clickAcceptModal() {
        await this.acceptModal.click()
    }

    async clickCancelModal() {
        await this.cancelModal.click()
    }

    async clickSaveButton(buttonText: 'Save & Preview' | 'Save Draft' ) {
        const toast_message = {
            'Save & Preview': 'Company updated successfully',
            'Save Draft': 'Company updated successfully',
        }

        await this.getSectionById(editSections.LAYOUT_HEADER).locator(this.page.getByRole('button', {name: buttonText})).click()
        await expect(this.getToastMessage(toast_message[buttonText])).toBeVisible({timeout: 3000})
    }

    async clickPublishCompany() {
        await this.getSectionById(editSections.LAYOUT_HEADER).locator(this.page.getByRole('button', {name: 'Publish Company'})).click()
        await this.assertElementVisible(this.page.getByRole('button', { name: 'Edit Company' }))
    }

    async clickEditCompany() {
        await this.page.getByRole('button', {name: 'Edit Company'}).click()
    }

    async clickBackToEdit() {
        await this.page.getByRole('button', {name: 'Back to Edit'}).click()
    }

    async clickLocalNavigatorItem(item: string) {
        await this.localNavigator.clickLocalNavigatorItem(item);
    }

    // -------------------------------------------------------------
    // -----------------------  Set text  -----------------------
    // -------------------------------------------------------------

    async setDescription(description: string) {
        await this.getDescriptionTextarea().fill(description)
        await this.getDescriptionTextarea().blur()
    }

    /**
     * Sets the text of a company basics input field like name, url
     * @param input_name - Name of the input field
     * @param text - Text to set in the input field
     */
    async setCompanyBasicsNameUrl(input_name: company_basics_input_names, text: string) {
        await this.getCompanyBasicsFormSectionInput(input_name).fill(text)
        await this.getCompanyBasicsFormSectionInput(input_name).blur()
    }

    async setFootprint(footprint: string[]) {
        const footprint_input = this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_FOOTPRINT)
        for (const location of footprint) {
            await footprint_input.click()
            await footprint_input.fill(location)
            await this.getMuiTreeItemByName(location).locator('[type="checkbox"]').click()
        }
        await footprint_input.blur()
    }

    async setYearOfFounding(year: string) {
        const year_of_founding_input = this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_YEAR_OF_FOUNDING)
        await year_of_founding_input.fill(year)
        await year_of_founding_input.blur()
    }

    
    async setInvestorDate(investor_order: number, date: string) {
        await this.getInvestorDateInput(investor_order).focus()
        await this.getInvestorDateInput(investor_order).fill('')
        await this.getInvestorDateInput(investor_order).pressSequentially(date)
        await this.getInvestorDateInput(investor_order).blur()
    }

    async setOwnerDate(date: string) {
        await this.getOwnerDateInput().focus()
        await this.getOwnerDateInput().fill('')
        await this.getOwnerDateInput().pressSequentially(date)
        await this.getOwnerDateInput().blur()
    } 

    async setOwnerName(name: string) {
        await this.getOwnerNameInput().click()
        await this.getOwnerNameInput().fill(name)
        await this.page.getByRole('option', {name: name}).click()
        await this.getOwnerNameInput().blur()
    } 

    async setFinancialsYear(year: string) {
        await this.getFinancialYearInput().fill(year)
        await this.getFinancialYearInput().blur()
    }

    async setGeoMixYear(year: string) {
        await this.getGeoMixYearInput().fill(year)
        await this.getGeoMixYearInput().blur()
    }

    async setFinancialsSingle(financial_type: financial_types, text: string) {
        await this.getFinancialsSingleInput(financial_type).fill(text)
        await this.getFinancialsSingleInput(financial_type).blur()
    }

    async setFinancialsRange(financial_type: financial_types, range_input: range_inputs, text: string) {
        await this.getFinancialsRangeInput(financial_type, range_input).fill(text)
        await this.getFinancialsRangeInput(financial_type, range_input).blur()
    }

    async setGeoMixTotalFtes(ftes: number) {
        await this.getGeoMixFtesInput().fill(ftes.toString())
        await this.getGeoMixFtesInput().blur()
    }

    async setGeoMixFtesOfLocation(order: number, ftes: number) {
        await this.getGeoMixFtesOfLocationInput(order).fill(ftes.toString())
        await this.getGeoMixFtesOfLocationInput(order).blur()
    }

    async setBusinessSlicesArea(area: string) {
        await this.getBusinessSlicesAreaInput().fill(area)
        await this.getBusinessSlicesAreaInput().blur()
        await this.getBusinessSlicesAreaInput().blur()
    }

    async setProductName(order: number, name: string) {
        await this.getProductNameInput(order).fill(name)
        await this.getProductNameInput(order).blur()
    }

    async setProductDescription(order: number, description: string) {
        await this.getProductDescriptionInput(order).fill(description)
        await this.getProductDescriptionInput(order).blur()
    }

    async setGrowthReview(growth_review: string) {
        await this.getGrowthReviewAreaInput().fill(growth_review)
        await this.getGrowthReviewAreaInput().blur()
    }

    async setPricingAndMarketAreaText(name: businessModelSections, text: string) {
        await this.getPricingAndMarketAreaInput(name).fill(text)
        await this.getPricingAndMarketAreaInput(name).blur()
    }

    async setCustomerSubSectionData(name: customer_sub_section_test_id, data: string) {
        const input = this.getCustomerSubSectionInput(name);

        await input.waitFor({ state: 'visible' });
        
        // Handle rich text editor (contenteditable div)
        try {
            await input.click({ trial: true });   // doesn't click, only validates hittability
        } catch (error) {
            logger.error(error, 'Editor not hittable:');
        }
        await input.click();
        // Select all and delete to clear contenteditable (fill('') doesn't work reliably)
        await this.page.keyboard.press('ControlOrMeta+A');
        await this.page.keyboard.press('Backspace');
        // Type new content if provided
        if (data) {
            await input.pressSequentially(data);
        }
        await input.blur();
    }

    async setCustomCustomerSubSectionTitle(order: number, title: string) {
        await this.getCustomCustomerSubSectionTitleInput(order).fill(title)
    }

    async setCustomCustomerSubSectionData(order: number, data: string) {
        await this.getCustomCustomerSubSectionDataInput(order).fill(data)
        await this.getCustomCustomerSubSectionDataInput(order).blur()
    }

    async setCustomCustomerSubSectionScale(order: number, scale: scale_types) {
        const scaleButton = this.getCustomCustomerSubSectionScaleButton(order, scale);
        await scaleButton.scrollIntoViewIfNeeded();
        await scaleButton.waitFor({ state: 'visible' });
        await scaleButton.click({ force: true });
        // Wait for the button to be pressed/selected
        await expect(scaleButton).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 });
    }

    async setInfoInCreateEditSourceModal(input_name: 'Source Title' | 'Link URL', text: string) {
        await this.modal.locator(this.getFormSectionByName(input_name)
                        .locator('input'))
                        .fill(text)
    }

    async setInfoInCreateCompanyModal(input_name: company_basics_input_names, text: string) {
        await this.modal.locator(this.getFormSectionByName(input_name)
                        .locator('input'))
                        .fill(text)
    }

    
    // -------------------------------------------------------------
    // -----------------------  Set options  -----------------------
    // -------------------------------------------------------------
    
    async setSingleMenuItem(name: string) {
        await this.page.getByRole('option', {name: name}).click()
    }
    
    async setMuiTreeItem(name: string) {
        await this.getMuiTreeItemByExactName(name).click()
    }

    async setHqLocation(location: string) {
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_HQ_LOCATION).click()
        await this.pauseFor(600)
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_HQ_LOCATION).fill(location)
        await this.page.getByRole('option', {name: location}).click()
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_HQ_LOCATION).blur()
    }

    async setIndustry(industry: string) {
        const industry_input =  this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_INDUSTRY)
        await industry_input.click()
        await this.pauseFor(600)
        await industry_input.fill(industry)
        await this.setMuiTreeItem(industry)
        await industry_input.focus()
        await industry_input.blur()
    }

    async setPrimaryMarket(market: string) {
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_PRIMARY_MARKET).click()
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_PRIMARY_MARKET).fill(market)
        await this.page.getByRole('option', {name: market}).click()
    }

    async setSecondaryMarket(market: string) {
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_SECONDARY_MARKET).click()
        await this.getCompanyBasicsFormSectionInput(company_basics_input_names.COMPANY_SECONDARY_MARKET).fill(market)
        await this.page.getByRole('option', {name: market}).click()
    }

    async setOwnershipType(ownership_type: ownership_types) {
        await this.getSectionById(editSections.COMPANY_BASICS).locator(this.getFormSectionByName('Ownership')
                                                          .getByRole('combobox'))
                                                          .click()
        await this.page.getByRole('option', {name: ownership_type}).click()
    }
    
    async setInvestorName(investor_order: number, name: string) {
        await this.getInvestorNameInput(investor_order).fill('')
        await this.page.waitForTimeout(800)
        await this.getInvestorNameInput(investor_order).fill(name)
        await this.page.getByRole('option', {name: name}).click()
        await this.getInvestorNameInput(investor_order).blur()
    }

    async setInvestorDateFormat(investor_order: number, format: date_formats) {
        await this.getInvestorDateFormat(investor_order).click()
        await this.setSingleMenuItem(format)
    }

    async setOwnerDateFormat(format: date_formats) {
        await this.getOwnerDateFormat().click()
        await this.setSingleMenuItem(format)
    }
    
    
    async setInvestorPercentage(investor_order: number, percentage: ownershipStake) {
        const percentageButton = this.getInvestorPercentageButtonGroup(investor_order, percentage);
        if (await percentageButton.isEnabled()) {
            await percentageButton.click()
        }
    }

    async setFinancialsFormat(financial_type: financial_types, format: financial_format_types) {
        await this.getFinancialsFormat(financial_type).click()
        await this.setSingleMenuItem(format)
    }

    getGeoMixTreeItem(location: string) {
        return this.page.locator('[role="treeitem"]').filter({ has: this.page.getByText(location, { exact: true }) }).last();
    }

    async setGeoMixLocation(order: number, location: string) {
        const input = this.getGeoMixLocationInput(order);
        await input.click();
        await input.type(location, { delay: 100 }); // Add a small delay between keystrokes
        
        // Wait for the tree dropdown to be visible
        await this.page.locator('[role="presentation"] [role="listbox"]').waitFor({ state: 'visible', timeout: 5000 });
        await this.page.waitForTimeout(500); // Small additional wait for tree to expand
        
        const treeItem = this.getGeoMixTreeItem(location);
        await treeItem.waitFor({ state: 'visible', timeout: 5000 });
        await treeItem.click();
    }

    /**
     * Sets the source of a source input field
     * @param source_locator - Locator for the source input field. All the source locaotrs are readily available in the page object
     * @param source - Source to set in the input field
     */
    async setSource(source_locator: Locator, source: string, set_option: boolean = true) {
        await source_locator.click()
        await source_locator.fill('') 
        await source_locator.fill(source) 
        const source_option = this.page.getByRole('option', {name: source})
        const source_select_state = await source_option.getAttribute('aria-selected') ?? 'false'
        if (set_option !== JSON.parse(source_select_state)) {
            await source_option.click()
        }
        await source_locator.blur()
    }

    // -------------------------------------------------------------
    // -----------------------  Remove options  -----------------------
    // -------------------------------------------------------------

    async removeChipComponent(form_locator: Locator, chip: string) {
        await form_locator.locator(this.getXIconOfChipComponent(chip)).click()
    }

    // -------------------------------------------------------------
    // -----------------------  Generic methods  -----------------------
    // -------------------------------------------------------------

    async waitForLoadState(state: 'load' | 'networkidle' | 'domcontentloaded' = 'domcontentloaded') {
        await this.page.waitForLoadState(state);
    }

    async pauseFor(ms: number): Promise<void> {
        await this.page.waitForTimeout(ms);
    }

    // -------------------------------------------------------------
    // -----------------------  Assert methods  -----------------------
    // -------------------------------------------------------------

    async assertNoDataAvailable(section: Locator, text: string) {
        await expect(section).toContainText(`No ${text} available`)
    }

    async assertBusinessSlicesPreview(exists: boolean = true) {
        this.assertElementVisible(this.getBusinessSlicesPreviewArea(), exists)
    }

    async assertPublishedStatusVisible() {
        await expect(this.getPublishedStatusWithIcon()).toBeVisible()
    }

    async assertDraftStatusVisible() {
        await expect(this.getPublishedDraftTag('Draft')).toBeVisible()
    }

    async assertCompanyName(name: string) {
        await expect(this.getCompanyName()).toContainText(name)
    }

}

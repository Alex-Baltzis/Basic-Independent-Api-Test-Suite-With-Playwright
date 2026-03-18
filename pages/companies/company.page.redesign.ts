import { Page, expect, Locator } from "@playwright/test";
import { BasicPage } from "../basicPage.page";
import { businessModelSections } from "../../enums/company.enums";
import { LocalNavigatorRedesign } from "../commonComponents/localNavigatorRedesign";
import { TranscriptFactory } from "../../test-data/factories/transcriptFactory";
import { ClientTranscriptPage } from "../transcripts/clientTranscript.page";
import { Company } from "../../test-data/factories/companiesFactory";

/**
 * Company details page (redesign) POM.
 *
 * Target route: /companies/:company_id/redesign
 *
 * Locator strategy:
 * - Major sections: stable `id` roots from FE (`#about-section`, `#business-model-section`, ...)
 * - Subsections: stable `data-test-id="subsection-..."`
 * - Request buttons: accessible names (aria-label / visible label), e.g. "Request Snapshot"
 */

export type CompanyRedesignSection =
  | "about"
  | "businessModel"
  | "customers"
  | "competitors"
  | "sources"
  | "management"
  | "potentialExperts";

export type CompanyRedesignSectionTitle =
  | "About"
  | "Business Model"
  | "Customers"
  | "Competitors"
  | "Sources"
  | "Management"
  | "Potential Experts";

type ServiceRequestType = "snapshot" | "voice_of_customer" | "competitive_intelligence";

export type BusinessModelSubsectionTitle =
  | "Key Business Breakdown"
  | "Products & Services"
  | "Growth Review"
  | "Pricing & Go-to-Market";

const SECTION_IDS: Record<CompanyRedesignSection, string> = {
  about: "about-section",
  businessModel: "business-model-section",
  customers: "customers-section",
  competitors: "competitors-section",
  sources: "sources-section",
  management: "management-section",
  potentialExperts: "experts-section",
};

const SECTION_TITLES: Record<CompanyRedesignSection, CompanyRedesignSectionTitle> = {
  about: "About",
  businessModel: "Business Model",
  customers: "Customers",
  competitors: "Competitors",
  sources: "Sources",
  management: "Management",
  potentialExperts: "Potential Experts"
};

const REQUEST_BUTTON_TEXT: Record<
  ServiceRequestType,
  { request: string; success: string }
> = {
  snapshot: { request: "Request Snapshot", success: "Snapshot Requested" },
  voice_of_customer: { request: "Request Voice of Customer", success: "Voice of Customer Requested" },
  competitive_intelligence: { request: "Request Competitive Landscape", success: "Competitive Landscape Requested" },
};

export class CompanyPageRedesign extends BasicPage {
  // Top-level stable anchors
  private appRoot: Locator;
  private layoutHeader: Locator;
  private main: Locator;
  private sectionsNav: LocalNavigatorRedesign;

  // Header actions (best-effort; some are icon buttons with no explicit aria-label)
  private requestSnapshotInHeader: Locator;

  url: string;

  constructor(page: Page, companyId: string) {
    super(page);
    this.url = `companies/${companyId}`;

    this.appRoot = this.page.getByTestId("app");
    this.layoutHeader = this.page.locator("#layout-header");
    this.main = this.page.locator("main");
    this.sectionsNav = new LocalNavigatorRedesign(page);

    // From rendered HTML: aria-label="Request Snapshot"
    this.requestSnapshotInHeader = this.layoutHeader.getByRole("button", {
      name: new RegExp(`^(${REQUEST_BUTTON_TEXT.snapshot.request}|${REQUEST_BUTTON_TEXT.snapshot.success})$`),
    });
  }

  // -------------------------------------------------------------
  // ----------------------- Major section roots -------------------
  // -------------------------------------------------------------

  /**
   * Stable major-section root, designed for snapshot tests.
   * Example: `await expect(pom.getSectionRoot("businessModel")).toHaveScreenshot()`
   */
  getSectionRoot(section: CompanyRedesignSection): Locator {
    return this.page.locator(`#${SECTION_IDS[section]}`);
  }

  /** Convenience per section */
  getAboutSection(): Locator {
    return this.getSectionRoot("about");
  }
  getAboutSectionSideContainer(): Locator {
    return this.page.locator('[data-testid="about-sidebar-container"]');
  }
  getBusinessModelSection(): Locator {
    return this.getSectionRoot("businessModel");
  }
  getCustomersSection(): Locator {
    return this.getSectionRoot("customers");
  }
  getCompetitorsSection(): Locator {
    return this.getSectionRoot("competitors");
  }
  getExpertsSection(): Locator {
    return this.getSectionRoot("potentialExperts");
  }
  getManagementSection(): Locator {
    return this.getSectionRoot("management");
  }
  getSourcesSection(): Locator {
    return this.getSectionRoot("sources");
  }

  /**
   * Subsection wrapper inside a section.
   * The FE uses `SubsectionData` which sets: data-test-id="subsection-${slugger.slug(title)}"
   * In some cases we also want to address a nested/variant subsection id, e.g.
   * - data-test-id="subsection-product"
   * - data-test-id="subsection-product-${slug}"
   */
  getSubsection(section: CompanyRedesignSection, subsection: string, slug?: string): Locator {
    const suffix = slug ? `-${slug}` : "";
    return this.getSectionRoot(section).locator(`[data-test-id="subsection-${subsection}${suffix}"]`);
  }

  // -------------------------------------------------------------
  // ----------------------- Header & layout -----------------------
  // -------------------------------------------------------------

  getAppRoot(): Locator {
    return this.appRoot;
  }

  getLayoutHeader(): Locator {
    return this.layoutHeader;
  }

  getCompanyNameHeading(): Locator {
    // CompanyTitle renders the name via a Typography heading.
    return this.layoutHeader.getByRole("heading").first();
  }

  getLastUpdateText(): Locator {
    // Last Update text is in a paragraph within the layout header
    return this.layoutHeader.getByText(/Last Update/i);
  }

  getEnrichedBadge(): Locator {
    // Enriched badge has aria-label="Enriched with Dialectica proprietary expert insights."
    // and contains an image with alt="Verified"
    return this.layoutHeader.getByLabel("Enriched with Dialectica proprietary expert insights.");
  }

  /**
   * Best-effort locator for the side panel.
   * Note: On desktop, "About" main section is hidden and the "About" content is in the side panel.
   * If you need stronger stability here, we should add a `data-testid` on the side panel container in FE.
   */
  getSidePanelAbout(): Locator {
    return this.main.locator('[class*="MuiContainer-root"]').filter({
      has: this.page.getByText("About", { exact: true }),
    }).first();
  }

  // -------------------------------------------------------------
  // ----------------------- Section navigation -------------------
  // -------------------------------------------------------------

  async clickSectionsNavItem(section: CompanyRedesignSection): Promise<void> {
    await this.sectionsNav.clickLocalNavigatorItem(SECTION_TITLES[section]);
  }

  // -------------------------------------------------------------
  // ----------------------- Request buttons ----------------------
  // -------------------------------------------------------------

  /**
   * Generic request-service button locator (Snapshot / Voice of Customer / Competitive Landscape).
   * Use `scope` to pin the search inside a section/root to avoid ambiguous matches.
   */
  getRequestServiceButton(type: ServiceRequestType, scope?: Locator): Locator {
    const parent = scope ?? this.page;
    const { request, success } = REQUEST_BUTTON_TEXT[type];
    return parent.getByRole("button", { name: new RegExp(`^(${request}|${success})$`) });
  }

  /** Call request button (used in Experts table cells). */
  getRequestCallButton(scope?: Locator): Locator {
    const parent = scope ?? this.page;
    return parent.getByRole("button", { name: /^(Request Call|Call Requested)$/ });
  }

  getRequestSnapshotButtonInHeader(): Locator {
    return this.requestSnapshotInHeader;
  }

  async clickRequestSnapshotInHeader(): Promise<void> {
    await this.requestSnapshotInHeader.click();
  }

  async clickRequestService(type: ServiceRequestType, scope?: Locator): Promise<void> {
    await this.getRequestServiceButton(type, scope).click();
  }

  async clickRequestCall(scope?: Locator): Promise<void> {
    await this.getRequestCallButton(scope).click();
  }

  // -------------------------------------------------------------
  // ------------------- About Section ---------------
  // -------------------------------------------------------------

  getAboutSectionIndustryDropdown(): Locator {
    return this.getAboutSectionSideContainer().getByRole('button');
  }

  getMuiPopoverPaper(): Locator {
    return this.page.locator('[role="presentation"]').locator('[class*="MuiPopover-paper"]');
  }

  getAboutSectionIndustryTooltip(): Locator {
    return this.getMuiPopoverPaper();
  }

  getAboutSectionIndustryTooltipRow(industryLevel: string, industryName: string): Locator {
    // Use regex to handle potential whitespace/separators between level and name
    return this.getAboutSectionIndustryTooltip().getByText(`${industryLevel}${industryName}`);
  }

  getAboutSectionSideContainerWebsiteIcon(): Locator {
    return this.getAboutSectionSideContainer().locator('[data-testid="LanguageIcon"]');  
  }

  getAboutSectionLinkedInIcon(): Locator {
    return this.getAboutSectionSideContainer().locator('[data-testid="LinkedInIcon"]');  
  }

  getAboutSectionOwnershipSources(): Locator {
    return this.getAboutSectionSideContainer().locator('[intent="level2"]:has-text("Ownership")').getByRole('button').first();
  }

  getContextualSourceByName(sourceName: string): Locator {
    return this.getMuiPopoverPaper().locator('p').getByText(sourceName);
  }

  async clickContextualLinkSourceByName(sourceName: string): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getContextualSourceByName(sourceName).click()
    ]);
    return newTab;
  }

  async clickContextualTranscriptSourceByName(transcript: TranscriptFactory): Promise<ClientTranscriptPage> {
    await this.getContextualSourceByName(transcript.getClientTranscriptSourceTitle()).click();
    const transcriptPage = new ClientTranscriptPage(this.page, transcript.getTranscriptId());
    await transcriptPage.waitForLoadState('load');
    return transcriptPage;
  }

  async clickAboutSectionOwnershipSources(): Promise<void> {
    await this.getAboutSectionOwnershipSources().click();
  }

  async clickAboutSectionSideContainerWebsiteIcon(): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getAboutSectionSideContainerWebsiteIcon().click()
  ]);
  return newTab
  }

  async clickAboutSectionLinkedInIcon(): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getAboutSectionLinkedInIcon().click()
  ]);
  return newTab
  }

  async clickAboutSectionIndustryDropdown(): Promise<void> {
    await this.getAboutSectionIndustryDropdown().click();
  }

  async assertAboutSectionIndustryLevelTooltip(industryTree: Record<string, string>): Promise<void> {
    await this.getAboutSectionIndustryDropdown().click();
    await this.pauseFor(400);
    for (const [level, industry] of Object.entries(industryTree)) {
      await this.assertElementVisible(this.getAboutSectionIndustryTooltipRow(level, industry));
    }
  }

  // -------------------------------------------------------------
  // ------------------- Business Model subsections ---------------
  // -------------------------------------------------------------

  /**
   * Returns the container for a Business Model subsection, keyed by its visible title.
   * Fallback method - only used when data-test-id is not available.
   */
  private getBusinessModelSubsectionByTitle(title: BusinessModelSubsectionTitle): Locator {
    // Go up two levels: text -> title wrapper -> subsection container
    return this.getBusinessModelSection()
      .getByText(title, { exact: true })
      .locator("../..");
  }

  /**
   * Returns the Key Business Breakdown subsection container.
   * Contains: Revenue Mix and other business breakdown details.
   * Uses title since no data-test-id is available in the enum.
   */
  getBusinessModelKeyBusinessBreakdown(): Locator {
    return this.getBusinessModelSubsectionByTitle("Key Business Breakdown");
  }

  /**
   * Returns the Products & Services subsection container.
   * Uses title since no data-test-id is available.
   */
  getBusinessModelProductsAndServices(): Locator {
    return this.getBusinessModelSubsectionByTitle("Products & Services");
  }

  /**
   * Returns a specific product container by product name.
   * Uses data-test-id="subsection-{slug}" where slug is the kebab-case product name.
   * Example: "Enterprise Software Platform" -> "subsection-enterprise-software-platform"
   * 
   * @param productName - The display name of the product
   * @returns Locator for the specific product container
   */
  getProductByName(productName: string): Locator {
    const slug = productName.toLowerCase().replace(/\s+/g, '-');
    return this.getBusinessModelSection().locator(`[data-test-id="subsection-${slug}"]`);
  }

  /**
   * Returns the Customer sample section within a product container.
   * Finds the innermost div containing "Customer sample" text and links.
   * 
   * @param productContainer - The product container locator (from getProductByName)
   * @returns Locator for the customer sample section
   */
  getCustomerSectionInProduct(productContainer: Locator): Locator {
    return productContainer
      .locator('div')
      .filter({ hasText: 'Customer sample' })
      .filter({ has: this.page.locator('a') })
      .last();
  }

  /**
   * Returns the Competitor sample section within a product container.
   * Finds the innermost div containing "Competitor sample" text and links.
   * 
   * @param productContainer - The product container locator (from getProductByName)
   * @returns Locator for the competitor sample section
   */
  getCompetitorSectionInProduct(productContainer: Locator): Locator {
    return productContainer
      .locator('div')
      .filter({ hasText: 'Competitor sample' })
      .filter({ has: this.page.locator('a') })
      .last();
  }

  /**
   * Returns the product title paragraph inside the Products & Services section.
   * @param productName - The display name of the product
   * @returns Locator for the product title
   */
  getProductTitle(productName: string): Locator {
    return this.getBusinessModelProductsAndServices().getByText(productName, { exact: true });
  }

  /**
   * Returns the "Description:" label within a product container.
   */
  getProductDescriptionLabel(productContainer: Locator): Locator {
    return productContainer.getByText('Description:');
  }

  /**
   * Returns the "Customer sample" heading within a product container.
   */
  getCustomerSampleHeading(productContainer: Locator): Locator {
    return productContainer.getByText('Customer sample', { exact: true });
  }

  /**
   * Returns the "Competitor sample" heading within a product container.
   */
  getCompetitorSampleHeading(productContainer: Locator): Locator {
    return productContainer.getByText('Competitor sample');
  }

  /**
   * Returns a company link (customer or competitor) by name within a product container.
   */
  getCompanyLinkInProduct(productContainer: Locator, companyName: string): Locator {
    return productContainer.getByRole('link', { name: companyName });
  }

  /**
   * Returns the "View Full List" button next to the Customer sample section within a product.
   */
  getViewFullListButtonForCustomers(productContainer: Locator): Locator {
    return this.getCustomerSampleHeading(productContainer)
      .locator('..')
      .getByRole('button', { name: 'View Full List' });
  }

  /**
   * Returns the "View Full List" button inside the Competitor sample section within a product.
   */
  getViewFullListButtonForCompetitors(productContainer: Locator): Locator {
    return this.getCompetitorSectionInProduct(productContainer).getByRole('button', { name: 'View Full List' });
  }

  /**
   * Returns the "Show more" button within a product container.
   */
  getShowMoreButton(productContainer: Locator): Locator {
    return productContainer.getByRole('button', { name: 'Show more' });
  }

  /**
   * Returns the "Show less" button within a product container (visible when details are expanded).
   */
  getShowLessButton(productContainer: Locator): Locator {
    return productContainer.getByRole('button', { name: 'Show less' });
  }

  /**
   * Returns the first button in a product container (e.g. source icon button that opens sources popover).
   */
  getProductsSourceButton(): Locator {
    return this.getBusinessModelSection().locator('div').filter({ hasText: /^Products & Services$/ }).getByTestId('sources-stack-button')
  }

  /** Clicks the company link (customer or competitor) by name within a product container. */
  async clickCompanyLinkInProduct(productContainer: Locator, companyName: string): Promise<void> {
    await this.getCompanyLinkInProduct(productContainer, companyName).click();
  }

  /** Clicks the View Full List button for customers within a product container. */
  async clickViewFullListButtonForCustomers(productContainer: Locator): Promise<void> {
    await this.getViewFullListButtonForCustomers(productContainer).click();
  }

  /** Clicks the View Full List button for competitors within a product container. */
  async clickViewFullListButtonForCompetitors(productContainer: Locator): Promise<void> {
    await this.getViewFullListButtonForCompetitors(productContainer).click();
  }

  /** Asserts Products & Services section is visible. */
  async expectProductsAndServicesSectionVisible(): Promise<void> {
    await expect(this.getBusinessModelProductsAndServices()).toBeVisible();
  }

  /** Asserts a product title is visible. */
  async expectProductTitleVisible(productName: string): Promise<void> {
    await expect(this.getProductTitle(productName)).toBeVisible();
  }

  /** Asserts the product description label is visible within a product container. */
  async expectProductDescriptionVisible(productContainer: Locator): Promise<void> {
    await expect(this.getProductDescriptionLabel(productContainer)).toBeVisible();
  }

  /** Asserts the company link (customer or competitor) by name is visible within a product container. */
  async expectCompanyLinkInProductVisible(productContainer: Locator, companyName: string): Promise<void> {
    await expect(this.getCompanyLinkInProduct(productContainer, companyName)).toBeVisible();
  }

  /** Asserts Customer sample heading and optional company link are visible within a product. */
  async expectCustomerSampleVisible(productContainer: Locator, companyName?: string): Promise<void> {
    await expect(this.getCustomerSampleHeading(productContainer)).toBeVisible();
    if (companyName) {
      await expect(this.getCompanyLinkInProduct(productContainer, companyName)).toBeVisible();
    }
  }

  /** Asserts Competitor sample heading and optional company link are visible within a product. */
  async expectCompetitorSampleVisible(productContainer: Locator, companyName?: string): Promise<void> {
    await expect(this.getCompetitorSampleHeading(productContainer)).toBeVisible();
    if (companyName) {
      await expect(this.getCompanyLinkInProduct(productContainer, companyName)).toBeVisible();
    }
  }

  /** Asserts View Full List button for customers is visible within a product. */
  async expectViewFullListButtonForCustomersVisible(productContainer: Locator): Promise<void> {
    await expect(this.getViewFullListButtonForCustomers(productContainer)).toBeVisible();
  }

  /** Asserts View Full List button for competitors is visible within a product. */
  async expectViewFullListButtonForCompetitorsVisible(productContainer: Locator): Promise<void> {
    await expect(this.getViewFullListButtonForCompetitors(productContainer)).toBeVisible();
  }

  /**
   * Returns the Growth Review subsection container.
   * Uses title since no data-test-id is available.
   */
  getBusinessModelGrowthReview(): Locator {
    return this.getBusinessModelSubsectionByTitle("Growth Review");
  }

  /**
   * Returns the Pricing & Go-to-Market subsection container.
   * Uses data-test-id from businessModelSections.GO_TO_MARKET enum.
   */
  getBusinessModelPricingAndGoToMarket(): Locator {
    return this.getSubsection("businessModel", businessModelSections.GO_TO_MARKET);
  }

  /**
   * Generic method to get any business model subsection by its enum value.
   * All subsections with data-test-id are at the business model root level and can be found directly.
   * The "Pricing & Go-to-Market" is just a visual grouping - the actual data-test-id elements are siblings.
   * 
   * @param subsection - The businessModelSections enum value (e.g., businessModelSections.PRICING)
   * @returns Locator for the subsection
   */
  getBusinessModelSubsection(subsection: businessModelSections): Locator {
    return this.getSubsection("businessModel", subsection);
  }

  // -------------------------------------------------------------
  // ---------------------- Customers subsections -----------------
  // -------------------------------------------------------------

  /**
   * "Insights" block inside Customers, containing:
   * Customer Overview / Concentration / Retention / Barriers to Switching / Key Purchasing Criteria / etc.
   *
   * Implementation detail: those are `SubsectionData` cards which render as direct children
   * of a wrapper container; each card has `data-test-id="subsection-..."`.
   */
  getCustomersInsightsContainer(): Locator {
    // Parent of the first SubsectionData card within the Customers section.
    return this.getCustomersSection()
      .locator('[data-test-id^="subsection-"]')
      .first()
      .locator("..");
  }

  getCustomersInsightSourceButton(customerInsightSubsectionTitle: string): Locator {
    return this.getCustomersInsightsContainer().getByText(customerInsightSubsectionTitle, { exact: true })
                                               .locator("..").getByRole('button');
  };

  /** Customers table "subsection" (grid). Useful for isolated snapshots. */
  getCustomersTable(): Locator {
    return this.getCustomersSection().getByRole("grid").first();
  }

  getCustomerRowByCustomerName(customerName: string): Locator {
    return this.getCustomersSection().getByRole('row', { name: customerName });
  }

  getCustomerNameCell(customerName: string): Locator {
    return this.getCustomersSection().getByRole('gridcell', { name: customerName });
  }

  getCustomerQuoteSourceIcon(customerName: string): Locator {
    return this.getCustomerNameCell(customerName).getByRole('button');
  }

  getCustomerQuoteButtonByCustomerName(customerName: string, quoteNumber: number): Locator {
    if (quoteNumber > 1) {
      return this.getCustomerRowByCustomerName(customerName).locator('[data-field="quotes"]').locator(`button:has-text("${quoteNumber} More")`);
    } else {
      return this.getCustomerRowByCustomerName(customerName).locator('[data-field="quotes"]').locator('button:has-text("More")');
    }
  }

  getCustomerGroupByButton(groupBy: 'Industry' | 'Product' | 'HQ'): Locator {
    return this.getCustomersSection().getByRole('group').getByRole('button', {name: groupBy});
  }

  getCustomerTabByName(tabName: string): Locator {
    return this.getCustomersSection().getByRole('tab', { name: tabName });
  }

  getRequestVoiceOfCustomerButton(): Locator {
    return this.getCustomersSection().getByRole('button', { name: 'Request Voice of Customer' });
  }

  getRequestedVoiceOfCustomerButton(): Locator {
    return this.getCustomersSection().getByLabel('Voice of Customer Requested!');
  }

  getCustomerRowRequestCallButton(customerName: string): Locator {
    return this.getCustomerRowByCustomerName(customerName).getByRole('button', { name: 'Expert' });
  }

  getCustomerRowRequestedCallButton(customerName: string): Locator {
    return this.getCustomerRowByCustomerName(customerName).getByLabel('Call Requested!');
  }

  getCustomerColumnByName(columnName: string): Locator {
    return this.getColumnsTooltip().getByText(columnName);
  }

  getCustomerRowInvestorsPlusToolttipButton(customerName: string): Locator {
    return this.getCustomerRowByCustomerName(customerName).locator('[data-field="ownerships"]').getByRole('button');
  }

  getCustomerSourcesButtonByName(customerName: string): Locator {
    return this.getCustomerNameCell(customerName).getByRole('button');
  }

  async clickCustomerTooltipLinkSource(sourceName: string): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getContextualSourceByName(sourceName).click()
    ]);
    return newTab;
  }

  async clickCustomerTooltipTranscriptSource(transcript: TranscriptFactory): Promise<ClientTranscriptPage> {
    this.getContextualSourceByName(transcript.getClientTranscriptSourceTitle()).click()
    const transcriptPage = new ClientTranscriptPage(this.page, transcript.getTranscriptId());
    await transcriptPage.waitForLoadState('load');
    return transcriptPage;
  }

  async clickCustomerSourcesButtonByName(customerName: string): Promise<void> {
    await this.getCustomerSourcesButtonByName(customerName).click();
  }

  async clickCustomerRowInvestorsPlusToolttipButton(customerName: string): Promise<void> {
    await this.getCustomerRowInvestorsPlusToolttipButton(customerName).click();
  }

  async clickCustomerColumnByName(columnName: string): Promise<void> {
    await this.getCustomerColumnByName(columnName).click();
  }

  async clickCustomerRowRequestCallButton(customerName: string): Promise<void> {
    await this.getCustomerRowRequestCallButton(customerName).click();
  }

  async clickRequestVoiceOfCustomerButton(): Promise<void> {
    await this.getRequestVoiceOfCustomerButton().click();
  }

  async clickCustomerTabByName(tabName: string): Promise<void> {
    await this.getCustomerTabByName(tabName).click();
  }

  async clickCustomerGroupByButton(groupBy: 'Industry' | 'Product' | 'HQ'): Promise<void> {
    await this.getCustomerGroupByButton(groupBy).click();
  }

  async clickCustomerQuoteButtonByCustomerName(customerName: string, quoteNumber: number): Promise<void> {
    await this.getCustomerQuoteButtonByCustomerName(customerName, quoteNumber).click();
  }

  async clickCustomerQuoteSourceIcon(customerName: string): Promise<void> {
    await this.getCustomerQuoteSourceIcon(customerName).click();
  }

  async clickCustomerName(customerCompany: Company): Promise<CompanyPageRedesign> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getCustomerNameCell(customerCompany.getName()).click()
    ]);
    const customerCompanyPage = new CompanyPageRedesign(newTab, customerCompany.getId());
    await customerCompanyPage.waitForLoadState('load');
    return customerCompanyPage;
  }

  async assertCustomerCompaniesVisible(customerCompanyName: string, isVisible: boolean): Promise<void> {
        await this.assertElementVisible(
            this.getCustomerRowByCustomerName(customerCompanyName),
            isVisible
        );
    }

  // -------------------------------------------------------------
  // ---------------------- Competitors subsections -----------------
  // -------------------------------------------------------------

  /** Competitors table "subsection" (grid). Useful for isolated snapshots and assertions. */
  getCompetitorsTable(): Locator {
    return this.getCompetitorsSection().getByRole("grid").first();
  }

  /** Get competitor row by company name */
  getCompetitorRowByCompetitorName(competitorName: string): Locator {
    return this.getCompetitorsTable().getByRole("row", { name: competitorName });
  }

  getCompetitorNameCell(competitorName: string): Locator {
    return this.getCompetitorsSection().getByRole('gridcell', { name: competitorName });
  }

  getCompetitorQuoteSourceIcon(competitorName: string): Locator {
    return this.getCompetitorNameCell(competitorName).getByRole('button');
  }

  getCompetitorQuoteButtonByCompetitorName(competitorName: string, quoteNumber: number = 0): Locator {
    if (quoteNumber >= 1) {
      return this.getCompetitorRowByCompetitorName(competitorName).locator('[data-field="quotes"]').locator(`a:has-text("Read ${quoteNumber} More")`);
    } else {
      return this.getCompetitorRowByCompetitorName(competitorName).locator('[data-field="quotes"]').locator('a:has-text("Read More")');
    }
  }

  getCompetitorGroupByButton(groupBy: 'Industry' | 'Product' | 'HQ'): Locator {
    return this.getCompetitorsSection().getByRole('group').getByRole('button', {name: groupBy});
  }

  getCompetitorTabByName(tabName: string): Locator {
    return this.getCompetitorsSection().getByRole('tab', { name: tabName });
  }

  getCompetitorRowRequestSnapshotButton(competitorName: string): Locator {
    return this.getCompetitorRowByCompetitorName(competitorName).getByRole('button', { name: 'Request Snapshot' });
  }

  getCompetitorRowRequestedCallButton(competitorName: string): Locator {
    return this.getCompetitorRowByCompetitorName(competitorName).getByLabel('Call Requested!');
  }

  getCompetitorColumnByName(columnName: string): Locator {
    return this.getColumnsTooltip().getByText(columnName);
  }

  getCompetitorRowInvestorsPlusToolttipButton(competitorName: string): Locator {
    return this.getCompetitorRowByCompetitorName(competitorName).locator('[data-field="ownerships"]').getByRole('button');
  }

  getCompetitorSourcesButtonByName(competitorName: string): Locator {
    return this.getCompetitorNameCell(competitorName).getByRole('button');
  }

  getCompetitorTooltipSource(sourceName: string): Locator {
    return this.getMuiPopoverPaper().getByText(sourceName);
  }

  getRequestCompetitiveLandscapeButton(): Locator {
    return this.getCompetitorsSection().getByRole('button', { name: 'Request Competitive Landscape' });
  }

  async clickRequestCompetitiveLandscapeButton(): Promise<void> {
    await this.getRequestVoiceOfCustomerButton().click();
  }

  async clickCompetitorTooltipLinkSource(sourceName: string): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getContextualSourceByName(sourceName).click()
    ]);
    return newTab;
  }

  async clickCompetitorTooltipTranscriptSource(transcript: TranscriptFactory): Promise<ClientTranscriptPage> {
    this.getContextualSourceByName(transcript.getClientTranscriptSourceTitle()).click()
    const transcriptPage = new ClientTranscriptPage(this.page, transcript.getTranscriptId());
    await transcriptPage.waitForLoadState('load');
    return transcriptPage;
  }

  async clickCompetitorSourcesButtonByName(competitorName: string): Promise<void> {
    await this.getCompetitorSourcesButtonByName(competitorName).click();
  }


  async clickCompetitorRowInvestorsPlusToolttipButton(competitorName: string): Promise<void> {
    await this.getCompetitorRowInvestorsPlusToolttipButton(competitorName).click();
  }

  async clickCompetitorColumnByName(columnName: string): Promise<void> {
    await this.getCompetitorColumnByName(columnName).click();
  }

  async clickCompetitorRowRequestSnapshotButton(competitorName: string): Promise<void> {
    await this.getCompetitorRowRequestSnapshotButton(competitorName).click();
  }

  async clickCompetitorTabByName(tabName: string): Promise<void> {
    await this.getCompetitorTabByName(tabName).click();
  }

  async clickCompetitorGroupByButton(groupBy: 'Industry' | 'Product' | 'HQ'): Promise<void> {
    await this.getCompetitorGroupByButton(groupBy).click();
  }

  async clickCompetitorQuoteButtonByCompetitorName(competitorName: string, quoteNumber: number): Promise<void> {
    await this.getCompetitorQuoteButtonByCompetitorName(competitorName, quoteNumber).click();
  }

  async clickCompetitorQuoteSourceIcon(competitorName: string): Promise<void> {
    await this.getCompetitorQuoteSourceIcon(competitorName).click();
  }

  async clickCompetitorName(competitorCompany: Company): Promise<CompanyPageRedesign> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getCompetitorNameCell(competitorCompany.getName()).click()
    ]);
    const competitorCompanyPage = new CompanyPageRedesign(newTab, competitorCompany.getId());
    await competitorCompanyPage.waitForLoadState('load');
    return competitorCompanyPage;
  }

  async assertCompetitorCompaniesVisible(competitorCompanyName: string, isVisible: boolean): Promise<void> {
    await this.assertElementVisible(
      this.getCompetitorRowByCompetitorName(competitorCompanyName),
      isVisible
    );
  }

    // -------------------------------------------------------------
  // ---------------------- Shared table and quote components -----
  // -------------------------------------------------------------
  // Generic locators that can be used for both Customers and Competitors tables

  getQuoteTooltip(): Locator {
    return this.page.locator('#sources-popover');
  }

  getQuoteTooltipTranscriptLink(): Locator {
    return this.getQuoteTooltip().locator('a').first();
  }

  getQuoteTooltipLink(): Locator {
    return this.getQuoteTooltip().getByRole('link');
  }

  getQuoteDrawer(): Locator {
    return this.page.locator('div[class*="MuiDrawer-paperAnchorRight"]');
  }

  getDrawerQuoteByText(quoteText: string): Locator {
    return this.getQuoteDrawer().locator(`div:has(> p:has-text("${quoteText}"))`);
  }

  getShowTableColumnsButton(table: "customers" | "competitors"): Locator {
    return this.getSectionRoot(table).getByRole('button', { name: 'Columns' });
  }

  getColumnsTooltip(): Locator {
    return this.page.locator('[role="tooltip"]');
  }

  async clickCustomersInsightSourceButton(customerInsightSubsectionTitle: string): Promise<void> {
    await this.getCustomersInsightSourceButton(customerInsightSubsectionTitle).click();
  }

  async clickShowTableColumnsButton(table: "customers" | "competitors"): Promise<void> {
    await this.getShowTableColumnsButton(table).click();
  }

  async clickRequestCallOfDrawerQuote(quoteType: 'Transcript' | 'Expert'): Promise<void> {
    await this.getDrawerQuoteByText(quoteType).getByRole('button', {name: 'Expert'}).click();
  }

  async clickLinkOfDrawerQuote(quoteText: string): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getDrawerQuoteByText(quoteText).getByRole('link').click()
    ]);
    return newTab;
  }

  async clickTranscriptOfDrawerQuote(transcript: TranscriptFactory, quoteText: string): Promise<ClientTranscriptPage> {
    this.getDrawerQuoteByText(quoteText).getByRole('link', { name: transcript.getClientTranscriptSourceTitle() }).click()
    const transcriptPage = new ClientTranscriptPage(this.page, transcript.getTranscriptId());
    await transcriptPage.waitForLoadState('load');
    return transcriptPage;
  }

  // -------------------------------------------------------------
  // ----------------------- Sources ---------------------------
  // -------------------------------------------------------------
  getSourcesSubSection(subsection: string): Locator {
    return this.getSourcesSection().locator(`div:has(> p:has-text("${subsection}"))`);
  }

  getSpecificSourceFromSourcesSubSection(subsection: string, source: string): Locator {
    return this.getSourcesSubSection(subsection).locator(`p:has-text("${source}")`);
  }

  async clickSpecificLinkSourceFromSourcesSubSection(subsection: string, source: string): Promise<Page> {
    const [newTab] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.getSpecificSourceFromSourcesSubSection(subsection, source).click()
    ]);
    return newTab;
  }

  async clickSpecificTranscriptSourceFromSourcesSubSection(subsection: string, transcript: TranscriptFactory): Promise<ClientTranscriptPage> {
    this.getSpecificSourceFromSourcesSubSection(subsection, transcript.getClientTranscriptSourceTitle()).click();
    const transcriptPage = new ClientTranscriptPage(this.page, transcript.getTranscriptId());
    await transcriptPage.waitForLoadState('load');
    return transcriptPage;
  }

  // -------------------------------------------------------------
  // ----------------------- Exec map ---------------------------
  // -------------------------------------------------------------

  getExecutiveMapSection(): Locator {
    return this.getManagementSection();
  }


  // -------------------------------------------------------------
  // ----------------------- Assertions ---------------------------
  // -------------------------------------------------------------

  async assertOnCompanyRedesignPage(): Promise<void> {
    // Keep it robust against baseURL and hostname.
    await expect(this.page).toHaveURL(this.url);
    await this.assertElementVisible(this.layoutHeader);
  }

  async assertBusinessModelSubsectionContent(subsection: businessModelSections, content: string): Promise<void> {
    await expect(this.getBusinessModelSubsection(subsection)).toContainText(content);
  }

  async assertGrowthReviewContent(content: string): Promise<void> {
    await expect(this.getBusinessModelGrowthReview()).toContainText(content);
  }

  /**
   * Verifies that a business model subsection is a sibling of the "Pricing & Go-to-Market" container,
   * meaning they are at the same level in the DOM hierarchy (not nested).
   * This ensures the subsection is at the business model root level, not inside the Pricing container.
   */
  async assertBusinessModelSubsectionIsSiblingOfPricingContainer(subsection: businessModelSections): Promise<void> {
    const subsectionLocator = this.getBusinessModelSubsection(subsection);
    const pricingContainer = this.getBusinessModelPricingAndGoToMarket();
    const businessModelSection = this.getBusinessModelSection();
    
    // Verify both are visible
    await expect(subsectionLocator).toBeVisible();
    await expect(pricingContainer).toBeVisible();
    
    // Verify the subsection is within the business model section
    await expect(businessModelSection.locator(`[data-test-id="subsection-${subsection}"]`)).toBeVisible();
    
    // Verify the subsection is NOT a descendant of the Pricing container
    // by checking that searching within the pricing container doesn't find it
    const subsectionInPricing = pricingContainer.locator(`[data-test-id="subsection-${subsection}"]`);
    await expect(subsectionInPricing).toHaveCount(0);
  }
}
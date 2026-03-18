import { Page } from "@playwright/test";
import { BasicPage } from "../basicPage.page";
import { mentionedCompanies } from "../../enums/transcript.enums";

export class ClientTranscriptPage extends BasicPage {
    url: string;

    constructor(page: Page, transcriptId: string) {
        super(page);
        this.url = `/transcripts/${transcriptId}`;
    }

    // -------------------------------------------------------------
    // -----------------------   Locators   ----------------------
    // -------------------------------------------------------------

    getCompaniesMentionedSection() {
        return this.page.locator('#companies_mentioned');
    }

    getActiveMentionedTab() {
        return this.getCompaniesMentionedSection().locator('[role*="tabpanel"]:not([hidden])')
    }

    getCompanyMentionedById(id: string) {
        return this.getActiveMentionedTab().locator(`[href*="${id}"]`);
    }

    getCompanyMentionedByName(name: string) {
        return this.getActiveMentionedTab().getByRole('link', { name: name });
    }

    getMentionedTabByText(text: mentionedCompanies) {
        return this.getCompaniesMentionedSection().getByRole('tab', { name: text });
    }  

    // -------------------------------------------------------------
    // -----------------------   Click Methods   ----------------------
    // -------------------------------------------------------------

    async clickCompanyMentionedById(id: string) {
        const {CompanyPage} = require('../companies/company.page');
        const newTab = await Promise.all([
            this.page.waitForEvent('popup'),
            this.getCompanyMentionedById(id).click()
        ])
        return new CompanyPage(newTab[0], id);
    }

    async clickMentionedTabByText(text: mentionedCompanies) {
        await this.getMentionedTabByText(text).click();
    }
    
    // -------------------------------------------------------------
    // -----------------------   Assertions   ----------------------
    // -------------------------------------------------------------

    async assertCompanyMentionedByName(name: string, isVisible: boolean = true) {
        await this.assertElementVisible(this.getCompanyMentionedByName(name), isVisible);
    }

    async assertTranscriptTitle(title: string) {
        let titleLocator = this.page.locator('h1').filter({hasText: title})
        await this.assertElementVisible(titleLocator, true);
    }

}
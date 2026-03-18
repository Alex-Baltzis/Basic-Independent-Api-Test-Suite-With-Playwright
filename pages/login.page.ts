import { Page, expect, Locator } from "@playwright/test";
import { BasicPage } from "./basicPage.page";

export class LoginPage extends BasicPage {
    
    emailInput: Locator;
    private submitButton = 'input[value="Continue"]';
    private errorMessageLocator = '.text-error';
    
    // url: string = 'users/sign_in';
    url: string = 'admin';
    
    public errorMessage = 'Could not find a user for that email address';

    constructor(page: Page) {
        super(page);
        this.emailInput = this.page.locator('#user_email');
    }

    async navigateTo(baseURL: string): Promise<void> {
        await this.page.goto(`${baseURL}`);
        const currentUrl = this.page.url();
        expect(currentUrl).toContain('sign_in');
    }

    async clickEmail(): Promise<void> {
        await this.emailInput.click();
    }

    async enterEmail(email: string): Promise<void> {
        await this.emailInput.fill(email);
    }

    async clickLoginButton(): Promise<void> {
        await this.page.click(this.submitButton);
    }

    async getSuccessMessage(): Promise<void> {
        const afterLoginUrl = this.page.url();
        expect(afterLoginUrl).toContain('magic_link_sent');
    }

    async getErrorMessage(): Promise<string> {
        return await this.page.textContent(this.errorMessageLocator) || "";
    }

    async assertMailInput(): Promise<void> {
        await this.assertElementVisible(this.emailInput);
    }
}
import { Page, Locator } from "@playwright/test";

export class LocalNavigator {
    private localNavigator: Locator;
    constructor(private page: Page) {
        this.page = page;
        this.localNavigator = this.page.getByLabel('sections')
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------
    
    getLocalNavigatorItem(item: string): Locator {
        return this.localNavigator.getByTitle(item)
    }

    // -------------------------------------------------------------
    // -----------------------Functional Methods-----------------------
    // -------------------------------------------------------------    

    async clickLocalNavigatorItem(item: string): Promise<void> {
        await this.getLocalNavigatorItem(item).click()
    }   
    
    
}
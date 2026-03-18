import { Page, Locator } from "@playwright/test";

export class LocalNavigatorRedesign {
    private localNavigator: Locator;
    constructor(private page: Page) {
        this.page = page;
        this.localNavigator = this.page.locator('[role="nav"]')
    }

    // -------------------------------------------------------------
    // -----------------------Dynamic Locators-----------------------
    // -------------------------------------------------------------
    
    getLocalNavigatorItem(item: string): Locator {
        return this.localNavigator.getByRole('tab', { name: item })
    }

    // -------------------------------------------------------------
    // -----------------------Functional Methods-----------------------
    // -------------------------------------------------------------    

    async clickLocalNavigatorItem(item: string): Promise<void> {
        await this.getLocalNavigatorItem(item).click()
    }   
    
    
}
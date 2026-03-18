import { Page, Locator } from "@playwright/test";

export class HeadcountLocationComponent {
    private page: Page;
    private headcountSection: Locator;

    constructor(page: Page) {
        this.page = page;
        this.headcountSection = this.page.locator('p[aria-label="Headcount Location"]').locator('..');
    }

    async getLocations(): Promise<{ location: string; percentage: string }[]> {
        const locationDivs = await this.headcountSection.locator('div[width]').all();
        const results = [];

        for (const div of locationDivs) {
            let location = '(no location)';
            const locationSpan = div.locator('span').first();
            
            if (await locationSpan.count() > 0) {
                location = await locationSpan.textContent() || '(no location)';
            } else {
                const locationP = div.locator('p').first();
                if (await locationP.count() > 0) {
                    location = await locationP.textContent() || '(no location)';
                }
            }
            
            const percentageElement = div.locator('p').last();
            const percentage = await percentageElement.textContent() || '0%';
            
            results.push({ location, percentage });
        }
        return results;
    }
} 
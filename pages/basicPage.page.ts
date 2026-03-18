import { Page, expect, Locator } from "@playwright/test";
import logger from "../logger";

export abstract class BasicPage {
    protected page: Page;
    abstract url: string;
    
    constructor(page: Page) {
      this.page = page;
    }

    getPage(): Page {
      return this.page;
    }

    getPageNotFound(): Locator {
      return this.page.locator('h1').filter({hasText: 'Page Not Found'})
    }

    async waitForLoadState(state: 'load' | 'networkidle' | 'domcontentloaded' = 'domcontentloaded') {
        await this.page.waitForLoadState(state);
    }

    async assertPageUrl(): Promise<void> {
        await this.page.waitForLoadState();
        await expect(this.page).toHaveURL(this.url);
    }

    async waitForUrl(url: string): Promise<void> {
      await this.page.waitForLoadState();
      await this.page.waitForURL(url);
    }

    async refreshPage(): Promise<void> {
        await this.page.reload();
        await this.waitForLoadState('networkidle');
    }

    async pauseFor(ms: number): Promise<void> {
        await this.page.waitForTimeout(ms);
    }

    async assertElementVisible(locator: Locator, visible: boolean = true, timeout: number = 10000): Promise<void> {
        if (visible) {
            await expect(locator).toBeVisible({ timeout });
        } else {
            await expect(locator).not.toBeVisible({ timeout });
        }
    }

    async waitForFontsToLoad(): Promise<void> {
      await this.page.waitForFunction(() => {
        return document.fonts.ready;
      });
    }

    async assertPageNotFound(): Promise<void> {
      await this.assertElementVisible(this.getPageNotFound())
  }

    async retry(
        fn: () => Promise<void>,
        options?: { retries?: number; delayMs?: number; retryMessage?: string }
      ): Promise<void> {
        const retries = options?.retries ?? 5;
        const delayMs = options?.delayMs ?? 500;
        const retryMessage = options?.retryMessage ?? 'Retrying...';
      
        let lastError: unknown;
      
        for (let attempt = 1; attempt <= retries; attempt++) {
          try {
            return await fn();
          } catch (err) {
            lastError = err;
            logger.warn(`${retryMessage} (${attempt}/${retries})`);
            if (attempt < retries) {
              await new Promise(res => setTimeout(res, delayMs));
            }
          }
        }
      
        throw lastError;
      }
    
    async moveMouseToLocation(x: number, y: number) {
      await this.page.mouse.move(x, y);
    }
    
    getFtesYoyGrowth(): Locator {
      return this.page.locator('[data-test-id="company-column-ftes"]').getByText('% YoY');
    }

    async pressKeyboardKey(key: string) {
      await this.page.keyboard.press(key);
    }
}
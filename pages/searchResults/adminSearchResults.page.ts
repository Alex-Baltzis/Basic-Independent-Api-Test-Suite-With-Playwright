import { Page } from '@playwright/test';
import { BasicSearchResult } from './searchResult.page';

export class AdminSearchResults extends BasicSearchResult {

    // Define selectors
    url: string = '/admin/search';

    constructor(page: Page) {
        super(page);
    }

}
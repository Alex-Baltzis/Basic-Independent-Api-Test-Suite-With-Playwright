import { Page } from '@playwright/test';
import { BasicSearchResult } from './searchResult.page';

export class ClientSearchResults extends BasicSearchResult {

    // Define selectors
    url: string = '/search';

    constructor(page: Page) {
        super(page);
    }

}
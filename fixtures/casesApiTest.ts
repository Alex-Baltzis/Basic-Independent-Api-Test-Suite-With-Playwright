import { test as base, request as pwRequest } from '@playwright/test';
import type { Logger } from 'pino';
import logger from '../logger';
import { CasesApiClient } from '../api/apiClients/casesApiClient';
import { CompleteApiClient } from '../api/apiClients/completeApiClient';

type CasesFixtures = {
  api: CompleteApiClient;
  logger: Logger;
};

/**
 * Custom Playwright test fixture for the Cases API.
 *
 * Provides:
 *  - `api`    – a fully initialised CasesApiClient bound to BASE_URL
 *  - `logger` – pino logger scoped to the running test
 *
 * Each test gets its own APIRequestContext (disposed automatically),
 * so parallel tests never share state.
 */
export const test = base.extend<CasesFixtures>({
  api: async ({}, use) => {
    const baseURL = process.env.BASE_URL || 'http://localhost:8080';

    const ctx = await pwRequest.newContext({
      baseURL,
      extraHTTPHeaders: { 'Content-Type': 'application/json' },
    });

    const client = new CompleteApiClient(ctx, baseURL);
    await use(client);

    await ctx.dispose();
  },

  logger: async ({}, use, testInfo) => {
    logger.info({ title: testInfo.title }, 'Test started');
    await use(logger);
    logger.info({ title: testInfo.title, status: testInfo.status }, 'Test finished');
  },
});

export { expect } from '@playwright/test';

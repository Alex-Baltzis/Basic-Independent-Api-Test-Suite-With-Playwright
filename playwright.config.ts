import { PlaywrightTestConfig } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'fs';
import logger from './logger';

dotenv.config({ path: `config/.env.${process.env.ENVIRONMENT || 'development'}` });

logger.info({ logLevel: (logger as any).level, env: process.env.ENVIRONMENT }, 'Logger initialized');

const isCiEnv = process.env.CI?.toLowerCase() === 'true';

if (!fs.existsSync('./auth')) {
  fs.mkdirSync('./auth');
}

const config: PlaywrightTestConfig = {
  testDir: 'tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: isCiEnv ? 2 : 4,
  fullyParallel: false,
  retries: isCiEnv ? 2 : 1,
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8080',
  },
  reporter: [
    [isCiEnv ? 'line' : 'list'],
    ['html', { open: 'never', outputFolder: 'playwright-report/html' }],
    ['junit', { outputFile: 'playwright-report/results.xml' }],
  ],

  projects: [
    {
      name: 'API',
      testDir: 'tests/api-tests',
      testMatch: ['**/*.spec.ts'],
    },
  ],
};

export default config;

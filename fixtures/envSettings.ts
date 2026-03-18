import { test as baseTest } from '@playwright/test';

type EnvSettings = {
  mailCatcherUrl: string;
};

export const test = baseTest.extend<{envSettings: EnvSettings;}>({
  envSettings: async (_, use) => {
    const mailCatcherUrl = process.env.MAILCATCHER_URL!;
    await use({ mailCatcherUrl });
  }
});

export const expect = test.expect;

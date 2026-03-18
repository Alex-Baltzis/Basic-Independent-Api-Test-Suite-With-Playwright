import { test, expect } from '../../../fixtures/casesApiTest';

test.describe('X-RateLimit-Remaining header', () => {

  test('is a non-negative integer when present in sessions', async ({ api, logger }) => {
    const maxAttempts = 10;
    let foundHeader: string | undefined;

    for (let i = 0; i < maxAttempts; i++) {
      const res = await api.sessionApiClient.createSessionRaw();
      const header = res.headers()['x-ratelimit-remaining'];
      if (header !== undefined) {
        foundHeader = header;
        break;
      }
    }

    if (foundHeader !== undefined) {
      const val = parseInt(foundHeader, 10);
      expect(Number.isInteger(val)).toBe(true);
      expect(val).toBeGreaterThanOrEqual(0);
    } else {
      logger.warn(`X-RateLimit-Remaining header was not observed in ${maxAttempts} consecutive calls — skipping assertion`);
    }
  });
});

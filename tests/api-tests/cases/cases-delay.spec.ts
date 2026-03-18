import { test, expect } from '../../../fixtures/casesApiTest';
import { CaseBuilder } from '../../../test-data/builders/caseBuilder';
import { caseMapper } from '../../../test-data/mappers/caseMapper';
import { delayCase, eventualConsistencyCase } from '../../../test-data/input/cases';

test.describe('Cases API – delay / eventual consistency', () => {
  test.describe.configure({ retries: 2 });

  const DELAY_MS = 200;

  test('GET /cases?delay= responds successfully after server delay', async ({ api }) => {
    const input = delayCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const start = Date.now();
    const list = await api.casesApiClient.listCases({ owner: input.owner, delay: DELAY_MS });
    const elapsed = Date.now() - start;

    expect(list.cases.length).toBeGreaterThanOrEqual(1);
    expect(elapsed).toBeGreaterThanOrEqual(DELAY_MS - 50);
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('delay parameter with minimum value (1ms)', async ({ api }) => {
    const input = delayCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    const res = await api.casesApiClient.listCasesRaw({ delay: 1 });
    const body = await res.json();
    expect(res.status()).toBe(200);
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('delay parameter with maximum value (2000ms)', async ({ api }) => {
    test.setTimeout(10_000);

    const res = await api.casesApiClient.listCasesRaw({ delay: 2000 });
    expect(res.status()).toBe(200);
  });

  test('data created just before delayed read is visible', async ({ api }) => {
    const input = eventualConsistencyCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const list = await api.casesApiClient.listCases({ owner: input.owner, delay: 100 });
    const found = list.cases.find(c => c.name === input.name);
    expect(found).toBeDefined();
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });
});

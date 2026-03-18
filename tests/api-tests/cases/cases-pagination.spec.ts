import { test, expect } from '../../../fixtures/casesApiTest';
import { Case } from '../../../api/interfaces/';
import { caseMapper } from '../../../test-data/mappers/caseMapper';
import { cursorSameOwnerCase } from '../../../test-data/input/cases';

/**
 * Pagination tests share a common owner so all tests in this suite
 * operate on the same data set. Data is seeded once by the first test
 * that needs it and cached for the rest of the suite.
 */
const TOTAL = 8;
let timestamp = Date.now();
let casesToDelete: Case[] = [];

test.describe('Cases API – cursor-based pagination', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ api }) => {
    for (let i = 0; i < TOTAL; i++) {
      const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(cursorSameOwnerCase(timestamp)));
      casesToDelete.push(created);
    }

  });

  test('seed data and verify first page returns has_more=true', async ({ api }) => {

    const page1 = await api.casesApiClient.listCases({ owner: cursorSameOwnerCase(timestamp).owner, limit: 3 });

    expect(page1.cases.length).toBe(3);
    expect(page1.has_more).toBe(true);
    expect(page1.next_cursor).toBeTruthy();
  });

  test('second page uses cursor from first page', async ({ api }) => {
    const page1 = await api.casesApiClient.listCases({ owner: cursorSameOwnerCase(timestamp).owner, limit: 3 });
    const page2 = await api.casesApiClient.listCases({ owner: cursorSameOwnerCase(timestamp).owner, limit: 3, cursor: page1.next_cursor });

    expect(page2.cases.length).toBeGreaterThan(0);
    expect(page2.cases.length).toBeLessThanOrEqual(3);

    const page1Ids = new Set(page1.cases.map(c => c.id));
    for (const c of page2.cases) {
      expect(page1Ids.has(c.id)).toBe(false);
    }
  });

  test('iterating all pages collects exactly TOTAL cases', async ({ api }) => {
    const allCases: Case[] = [];
    let cursor: string | undefined;
    let safeguard = 0;

    do {
      const page = await api.casesApiClient.listCases({ owner: cursorSameOwnerCase(timestamp).owner, limit: 2, cursor });
      allCases.push(...page.cases);
      cursor = page.has_more ? page.next_cursor : undefined;
      safeguard++;
    } while (cursor && safeguard < 20);

    expect(allCases.length).toBe(TOTAL);

    const ids = allCases.map(c => c.id);
    expect(new Set(ids).size).toBe(TOTAL);
  });

  test('last page has has_more=false and no next_cursor', async ({ api }) => {
    let cursor: string | undefined;
    let lastPage;
    let safeguard = 0;

    do {
      lastPage = await api.casesApiClient.listCases({ owner: cursorSameOwnerCase(timestamp).owner, limit: 4, cursor });
      cursor = lastPage.has_more ? lastPage.next_cursor : undefined;
      safeguard++;
    } while (cursor && safeguard < 20);

    expect(lastPage!.has_more).toBe(false);
    expect(lastPage!.next_cursor).toBeFalsy();
  });

  test('filtering by non-existent owner returns empty list', async ({ api }) => {
    const list = await api.casesApiClient.listCases({ owner: 'no-such-owner-ever' });

    expect(list.cases).toHaveLength(0);
    expect(list.has_more).toBe(false);
  });

  test.afterAll(async ({ api }) => {
      for (const c of casesToDelete) {
        await api.casesApiClient.deleteCase(c.id);
      }
  });
});

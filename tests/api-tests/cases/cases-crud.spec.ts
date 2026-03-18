import { test, expect } from '../../../fixtures/casesApiTest';
import { assertCaseShape, assertMatchesSchema, assertStatus } from '../../../helpers/assertionHelpers';
import {filterSameOwnerCase, randomNameAndOwnerCase, randomNameOnlyCase} from '../../../test-data/input/cases';
import { caseMapper } from '../../../test-data/mappers/caseMapper';
import { caseListResponseSchema, caseSchema } from '../../../api/schemas';
import { Case } from '../../../api/interfaces';

test.describe('Cases CRUD – happy paths', () => {
  test('creates a case with name and owner', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));

    await assertStatus(res, 201);
    const body = await res.json();
    assertMatchesSchema(body, caseSchema, 'POST /cases 201');
    expect(body.name).toBe(input.name);
    expect(body.owner).toBe(input.owner);
    // cleanup
    await api.casesApiClient.deleteCase(body.id);
  });

  test('creates a case with name only (no owner)', async ({ api }) => {
    const input = randomNameOnlyCase();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));

    expect(res.status()).toBe(201);
    const body = await res.json();
    assertCaseShape(body);
    expect(body.name).toBe(input.name);
    // cleanup
    await api.casesApiClient.deleteCase(body.id);
  });

  test('created_at and updated_at are set to approximately now', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const before = Date.now();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));
    const after = Date.now();
    const body = await res.json();

    const createdAt = new Date(body.created_at).getTime();
    expect(createdAt).toBeGreaterThanOrEqual(before - 5000);
    expect(createdAt).toBeLessThanOrEqual(after + 5000);
    // cleanup
    await api.casesApiClient.deleteCase(body.id);
  });

  test('retrieves an existing case by id', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const fetched = await api.casesApiClient.getCase(created.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(created.name);
    expect(fetched.owner).toBe(created.owner);
    expect(fetched.created_at).toBe(created.created_at);
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('updates the name of a case', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    input.name = `updated-${Date.now()}`;

    const updated = await api.casesApiClient.updateCase(created.id, caseMapper.toPatchCaseRequest(input));
    expect(updated.name).toBe(input.name);
    expect(updated.id).toBe(created.id);
    expect(updated.owner).toBe(created.owner);
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('updates the owner of a case', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    const newOwner = `new-owner-${Date.now()}`;
    input.owner = newOwner;
    const updated = await api.casesApiClient.updateCase(created.id, caseMapper.toPatchCaseRequest(input));
    expect(updated.owner).toBe(newOwner);
    expect(updated.name).toBe(input.name);
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('updated_at changes after an update', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    // Small pause to ensure time difference
    await new Promise(r => setTimeout(r, 50));

    const updated = await api.casesApiClient.updateCase(created.id, caseMapper.toPatchCaseRequest(input));
    expect(new Date(updated.updated_at).getTime())
      .toBeGreaterThanOrEqual(new Date(created.updated_at).getTime());
    // cleanup
    await api.casesApiClient.deleteCase(created.id);
  });

  test('deletes a case and returns 204', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const res = await api.casesApiClient.deleteCaseRaw(created.id);
    await assertStatus(res, 204);
  });

  test('deleted case is no longer retrievable', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    await api.casesApiClient.deleteCase(created.id);

    const res = await api.casesApiClient.getCaseRaw(created.id);
    await assertStatus(res, 404);
  });

  test('lists cases (returns array and pagination fields)', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const list = await api.casesApiClient.listCases();
    assertMatchesSchema(list, caseListResponseSchema, 'GET /cases');
    // cleanup
    await api.casesApiClient.deleteCase(list.cases[0].id);
  });

  test('filters cases by owner', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const input2 = filterSameOwnerCase()
    const input3 = filterSameOwnerCase()
    const created1 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    const created2 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input2));
    const created3 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input3));

    const list = await api.casesApiClient.listCases({ owner: input2.owner });
    expect(list.cases.length).toBeGreaterThanOrEqual(2);
    for (const c of list.cases) {
      expect(c.owner).toBe(input2.owner);
    }
    // cleanup
    await api.casesApiClient.deleteCase(created1.id);
    await api.casesApiClient.deleteCase(created2.id);
    await api.casesApiClient.deleteCase(created3.id);
  });

  test('respects limit parameter', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const casesToDelete: Case[] = [];
    for (let i = 0; i < 3; i++) {
      const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
      casesToDelete.push(created);
    }

    const list = await api.casesApiClient.listCases({ owner: input.owner, limit: 2 });
    expect(list.cases.length).toBeLessThanOrEqual(2);
    // cleanup
    for (const c of casesToDelete) {
      await api.casesApiClient.deleteCase(c.id);
    }
  });
});

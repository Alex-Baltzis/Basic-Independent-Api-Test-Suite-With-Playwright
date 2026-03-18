import { test, expect } from '../../../fixtures/casesApiTest';
import {
  assertErrorResponse,
  assertStatus,
} from '../../../helpers/assertionHelpers';
import { nameExceeding200CharsCase, ownerExceeding100CharsCase, randomNameAndOwnerCase, randomOwnerOnlyCase } from '../../../test-data/input/cases';
import { caseMapper } from '../../../test-data/mappers/caseMapper';

test.describe('Cases API – negative / error cases', () => {
  test('GET /cases/:id with non-existent id returns 404', async ({ api }) => {
    const res = await api.casesApiClient.getCaseRaw('non-existent-id-999');
    const err = await assertErrorResponse(res, 404);
    expect(err.error).toBeTruthy();
  });

  test('PATCH /cases/:id with non-existent id returns 404', async ({ api }) => {
    const res = await api.casesApiClient.updateCaseRaw('non-existent-id-999', { name: 'x' });
    await assertStatus(res, 404);
  });

  test('DELETE /cases/:id with non-existent id returns 404', async ({ api }) => {
    const res = await api.casesApiClient.deleteCaseRaw('non-existent-id-999');
    await assertStatus(res, 404);
  });

  test('empty name returns 422 VALIDATION', async ({ api }) => {
    const res = await api.casesApiClient.createCaseRaw({ name: '' });
    const err = await assertErrorResponse(res, 422, 'VALIDATION');
    expect(err.details).toBeDefined();
  });

  test('missing name field returns 422', async ({ api }) => {
    const input = randomOwnerOnlyCase();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));
    await assertStatus(res, 422);
  });

  test('name exceeding 200 chars returns 422', async ({ api }) => {
    const input = nameExceeding200CharsCase();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));
    await assertStatus(res, 422);
  });

  test('owner exceeding 100 chars returns 422', async ({ api }) => {
    const input = ownerExceeding100CharsCase();
    const res = await api.casesApiClient.createCaseRaw(caseMapper.toCreateCaseRequest(input));
    await assertStatus(res, 422);
  });

  test('empty name on update returns 422', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const createCase = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    input.name = '';
    const res = await api.casesApiClient.updateCaseRaw(createCase.id, caseMapper.toPatchCaseRequest(input));
    await assertStatus(res, 422);
    //cleanup
    await api.casesApiClient.deleteCase(createCase.id);
  });

  test('name exceeding 200 chars on update returns 422', async ({ api }) => {
    const input = nameExceeding200CharsCase();
    const createCase = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    input.name = 'a'.repeat(201);
    const res = await api.casesApiClient.updateCaseRaw(createCase.id, caseMapper.toPatchCaseRequest(input));
    await assertStatus(res, 422);
    //cleanup
    await api.casesApiClient.deleteCase(createCase.id);
  });

  test('owner exceeding 100 chars on update returns 422', async ({ api }) => {
    const input = ownerExceeding100CharsCase();
    const createCase = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    input.owner = 'o'.repeat(101);
    const res = await api.casesApiClient.updateCaseRaw(createCase.id, caseMapper.toPatchCaseRequest(input));
    await assertStatus(res, 422);
    //cleanup
    await api.casesApiClient.deleteCase(createCase.id);
  });

  test('limit=0 is handled gracefully', async ({ api }) => {
    const res = await api.casesApiClient.listCasesRaw({ limit: 0 });
    const status = res.status();
    expect([200, 400, 422]).toContain(status);
  });

  test('negative limit is handled gracefully', async ({ api }) => {
    const res = await api.casesApiClient.listCasesRaw({ limit: -1 });
    const status = res.status();
    expect([200, 400, 422]).toContain(status);
  });

  test('limit exceeding maximum (100) is handled gracefully', async ({ api }) => {
    const res = await api.casesApiClient.listCasesRaw({ limit: 999 });
    const status = res.status();
    expect([200, 400, 422]).toContain(status);
  });

  test('double delete returns 404 on second attempt', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const createCase = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    await api.casesApiClient.deleteCase(createCase.id);

    const res = await api.casesApiClient.deleteCaseRaw(createCase.id);
    await assertStatus(res, 404);
  });
});

import { test, expect } from '../../../fixtures/casesApiTest';
import { assertMatchesSchema } from '../../../helpers/assertionHelpers';
import {
  caseSchema,
  caseListResponseSchema,
  errorResponseSchema,
} from '../../../api/schemas';
import { randomNameAndOwnerCase } from '../../../test-data/input/cases';
import {caseMapper} from '../../../test-data/mappers/caseMapper';

test.describe('Cases API – contract / schema validation', () => {

  test('POST /cases 201 response matches Case schema', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    const caseResponse = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    assertMatchesSchema(caseResponse, caseSchema, 'POST /cases 201');
    // cleanup
    await api.casesApiClient.deleteCase(caseResponse.id);
  });

  test('GET /cases/:id response matches Case schema', async ({ api }) => {
    const testCase = randomNameAndOwnerCase();
    const createCaseResponse = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(testCase));
    const getCaseResponse = await api.casesApiClient.getCase(createCaseResponse.id);
    assertMatchesSchema(getCaseResponse, caseSchema, 'GET /cases/:id');
    // cleanup
    await api.casesApiClient.deleteCase(createCaseResponse.id);
  });

  test('PATCH /cases/:id response matches Case schema', async ({ api }) => {
    const testCase = randomNameAndOwnerCase();
    const createCaseResponse = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(testCase));
    testCase.name = `updated-name`;
    const updateCaseResponse = await api.casesApiClient.updateCase(createCaseResponse.id, caseMapper.toPatchCaseRequest(testCase));
    assertMatchesSchema(updateCaseResponse, caseSchema, 'PATCH /cases/:id');
    // cleanup
    await api.casesApiClient.deleteCase(createCaseResponse.id);
  });

  test('GET /cases response matches CaseListResponse schema', async ({ api }) => {
    const testCase = randomNameAndOwnerCase();
    const createCaseResponse = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(testCase));
    const list = await api.casesApiClient.listCases();
    assertMatchesSchema(list, caseListResponseSchema, 'GET /cases');
    // cleanup
    await api.casesApiClient.deleteCase(createCaseResponse.id);
  });

  test('404 on GET /cases/:id matches ErrorResponse schema', async ({ api }) => {
    const res = await api.casesApiClient.getCaseRaw('does-not-exist');
    expect(res.status()).toBe(404);
    const body = await res.json();
    assertMatchesSchema(body, errorResponseSchema, 'GET /cases/:id 404');
  });

  test('422 on POST /cases matches ErrorResponse schema', async ({ api }) => {
    const res = await api.casesApiClient.createCaseRaw({ name: '' });
    expect(res.status()).toBe(422);
    const body = await res.json();
    assertMatchesSchema(body, errorResponseSchema, 'POST /cases 422');
  });

  test('404 on DELETE /cases/:id matches ErrorResponse schema', async ({ api }) => {
    const res = await api.casesApiClient.deleteCaseRaw('does-not-exist');
    expect(res.status()).toBe(404);
    const body = await res.json();
    assertMatchesSchema(body, errorResponseSchema, 'DELETE /cases/:id 404');
  });

});

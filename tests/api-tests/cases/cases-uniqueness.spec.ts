import { test, expect } from '../../../fixtures/casesApiTest';
import { assertCaseShape } from '../../../helpers/assertionHelpers';
import { cursorSameOwnerCase, randomNameAndOwnerCase } from '../../../test-data/input/cases';
import { caseMapper } from '../../../test-data/mappers/caseMapper';
import { sameNameDifferentOwnerCase } from '../../../test-data/input/cases';

test.describe('Cases API – uniqueness (name + owner)', () => {
  test('creating a case with the same name+owner returns 200 and the existing case', async ({ api }) => {
    const input = randomNameAndOwnerCase();

    const first = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const second = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    expect(second.id).toBe(first.id);
    expect(second.name).toBe(first.name);
    expect(second.owner).toBe(first.owner);
    expect(second.created_at).toBe(first.created_at);
    // cleanup
    await api.casesApiClient.deleteCase(first.id);
  });

  test('same name with different owner creates a new case', async ({ api }) => {
    const input1 = sameNameDifferentOwnerCase();
    const input2 = sameNameDifferentOwnerCase();

    const case1 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input1));
    const case2 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input2));

    expect(case1.id).not.toBe(case2.id);
    expect(case1.name).toBe(case2.name);
    expect(case1.owner).not.toBe(case2.owner);
    // cleanup
    await api.casesApiClient.deleteCase(case1.id);
    await api.casesApiClient.deleteCase(case2.id);
  });

  test('same owner with different name creates a new case', async ({ api }) => {
    let timestamp = Date.now();
    const input1 = cursorSameOwnerCase(timestamp);
    const input2 = cursorSameOwnerCase(timestamp);

    const case1 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input1));
    const case2 = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input2));

    expect(case1.id).not.toBe(case2.id);
    // cleanup
    await api.casesApiClient.deleteCase(case1.id);
    await api.casesApiClient.deleteCase(case2.id);
  });

  test('duplicate creation returns well-formed Case object', async ({ api }) => {
    const input = randomNameAndOwnerCase();
    await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    const dup = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    assertCaseShape(dup);
    // cleanup
    await api.casesApiClient.deleteCase(dup.id);
  });
});

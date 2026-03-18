import { test, expect } from '../../../fixtures/casesApiTest';
import { assertCaseShape, assertStatus } from '../../../helpers/assertionHelpers';
import { randomNameAndOwnerCase } from '../../../test-data/input/cases';
import { caseMapper } from '../../../test-data/mappers/caseMapper';

test.describe('Cases API – stateful end-to-end flow', () => {
  test('create → read → update → list → delete lifecycle', async ({ api }) => {
    // 1. Create a session (proves auth layer works)
    const session = await api.sessionApiClient.createSession();
    expect(session.token).toBeTruthy();

    // 2. Create a case
    const input = randomNameAndOwnerCase();
    const created = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));

    assertCaseShape(created);
    expect(created.name).toBe(input.name);
    expect(created.owner).toBe(input.owner);

    // 3. Read the case back
    const fetched = await api.casesApiClient.getCase(created.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(created.name);
    expect(fetched.owner).toBe(created.owner);

    // 4. Update the case
    input.name = `updated-flow-name-${Date.now()}`;
    const updated = await api.casesApiClient.updateCase(created.id, caseMapper.toPatchCaseRequest(input));
    expect(updated.name).toBe(input.name);
    expect(updated.id).toBe(created.id);
    expect(updated.owner).toBe(input.owner);

    // 5. List cases and verify the updated case appears with new name
    const list = await api.casesApiClient.listCases({ owner: input.owner });
    const found = list.cases.find(c => c.id === created.id);
    expect(found).toBeDefined();
    expect(found!.name).toBe(input.name);

    // 6. Delete the case
    const deleteRes = await api.casesApiClient.deleteCaseRaw(created.id);
    await assertStatus(deleteRes, 204);

    // 7. Verify deletion – GET should 404
    const getAfterDelete = await api.casesApiClient.getCaseRaw(created.id);
    await assertStatus(getAfterDelete, 404);

    // 8. Verify deletion – list should not contain deleted case
    const listAfterDelete = await api.casesApiClient.listCases({ owner: input.owner });
    const stillThere = listAfterDelete.cases.find(c => c.id === created.id);
    expect(stillThere).toBeUndefined();
  });

  test('create same case twice returns existing on second call', async ({ api }) => {
    const input = randomNameAndOwnerCase();

    const first = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    const second = await api.casesApiClient.createCase(caseMapper.toCreateCaseRequest(input));
    expect(second.id).toBe(first.id);

    // Clean up
    await api.casesApiClient.deleteCase(first.id);

    const res = await api.casesApiClient.getCaseRaw(first.id);
    await assertStatus(res, 404);
  });
});

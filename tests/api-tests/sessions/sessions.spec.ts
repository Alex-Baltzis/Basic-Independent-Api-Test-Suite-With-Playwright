import { test, expect } from '../../../fixtures/casesApiTest';
import { assertMatchesSchema } from '../../../helpers/assertionHelpers';
import { sessionResponseSchema } from '../../../api/schemas/sessionSchemas';

test.describe('POST /sessions', () => {

  test('POST /sessions response matches SessionResponse schema', async ({ api }) => {
    const session = await api.sessionApiClient.createSession();
    assertMatchesSchema(session, sessionResponseSchema, 'POST /sessions');
  });
  
  test('creates a session and returns token + expiry', async ({ api }) => {
    const session = await api.sessionApiClient.createSession();

    expect(session.token).toBeTruthy();
    expect(typeof session.token).toBe('string');
    expect(session.token.length).toBeGreaterThan(0);

    expect(session.expires_at).toBeTruthy();
    const expiry = new Date(session.expires_at);
    expect(expiry.getTime()).not.toBeNaN();
    expect(expiry.getTime()).toBeGreaterThan(Date.now());
  });

  test('each session returns a unique token', async ({ api }) => {
    const [s1, s2] = await Promise.all([
      api.sessionApiClient.createSession(),
      api.sessionApiClient.createSession(),
    ]);

    expect(s1.token).not.toBe(s2.token);
  });

  test('response matches the SessionResponse schema', async ({ api }) => {
    const session = await api.sessionApiClient.createSession();
    assertMatchesSchema(session, sessionResponseSchema, 'SessionResponse');
  });

  test('response status is 200', async ({ api }) => {
    const res = await api.sessionApiClient.createSessionRaw();
    expect(res.status()).toBe(200);
  });
});

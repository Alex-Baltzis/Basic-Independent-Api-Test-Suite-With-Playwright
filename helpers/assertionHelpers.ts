import { expect, APIResponse } from '@playwright/test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { ErrorResponse, Case } from '../api/interfaces';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

/**
 * Validate a JSON body against a JSON Schema derived from the OpenAPI spec.
 * Throws a descriptive assertion error on mismatch.
 */
export function assertMatchesSchema(body: unknown, schema: Record<string, unknown>, label = 'response'): void {
  const validate = ajv.compile(schema);
  const valid = validate(body);
  if (!valid) {
    const errors = validate.errors?.map(e => `${e.instancePath || '/'} ${e.message}`).join('; ');
    throw new Error(`Schema validation failed for ${label}: ${errors}`);
  }
}

/** Assert HTTP status code */
export async function assertStatus(res: APIResponse, expected: number): Promise<void> {
  expect(res.status(), `Expected status ${expected} but got ${res.status()}`).toBe(expected);
}

/** Assert an error response matches the structured format */
export async function assertErrorResponse(
  res: APIResponse,
  expectedStatus: number,
  expectedCode?: string,
): Promise<ErrorResponse> {
  await assertStatus(res, expectedStatus);
  const body: ErrorResponse = await res.json();
  expect(body.error).toBeTruthy();
  if (expectedCode) {
    expect(body.code).toBe(expectedCode);
  }
  return body;
}

/** Assert the Case object has required fields with correct types */
export function assertCaseShape(c: Case): void {
  expect(typeof c.id).toBe('string');
  expect(c.id.length).toBeGreaterThan(0);
  expect(typeof c.name).toBe('string');
  expect(typeof c.created_at).toBe('string');
  expect(typeof c.updated_at).toBe('string');
  expect(new Date(c.created_at).getTime()).not.toBeNaN();
  expect(new Date(c.updated_at).getTime()).not.toBeNaN();
}

/** Assert rate-limit header presence (optional — never fail if absent) */
export function checkRateLimitHeader(res: APIResponse): number | undefined {
  const val = res.headers()['x-ratelimit-remaining'];
  if (val !== undefined) {
    const parsed = parseInt(val, 10);
    expect(parsed).toBeGreaterThanOrEqual(0);
    return parsed;
  }
  return undefined;
}

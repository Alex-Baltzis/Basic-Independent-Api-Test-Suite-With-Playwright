/**
 * JSON Schema definitions derived from openapi.yaml for runtime validation.
 * Used by contract tests to assert response shapes match the OpenAPI spec.
 */

export const sessionResponseSchema = {
  type: 'object',
  required: ['token', 'expires_at'],
  properties: {
    token: { type: 'string' },
    expires_at: { type: 'string', format: 'date-time' },
  },
  additionalProperties: false,
} as const;

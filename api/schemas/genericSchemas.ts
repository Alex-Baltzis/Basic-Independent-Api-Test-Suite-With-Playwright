/**
 * JSON Schema definitions derived from openapi.yaml for runtime validation.
 * Used by contract tests to assert response shapes match the OpenAPI spec.
 */

export const errorResponseSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: { type: 'string' },
    code: { type: 'string' },
    details: {
      type: 'object',
      additionalProperties: { type: 'string' },
    },
  },
  additionalProperties: false,
} as const;

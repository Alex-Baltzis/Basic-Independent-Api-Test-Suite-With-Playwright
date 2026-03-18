/**
 * JSON Schema definitions derived from openapi.yaml for runtime validation.
 * Used by contract tests to assert response shapes match the OpenAPI spec.
 */

export const caseSchema = {
  type: 'object',
  required: ['id', 'name', 'created_at', 'updated_at'],
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    owner: { type: 'string' },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
  additionalProperties: false,
} as const;

export const caseListResponseSchema = {
  type: 'object',
  required: ['cases', 'has_more'],
  properties: {
    cases: {
      type: 'array',
      items: caseSchema,
    },
    next_cursor: { type: 'string' },
    has_more: { type: 'boolean' },
  },
  additionalProperties: false,
} as const;

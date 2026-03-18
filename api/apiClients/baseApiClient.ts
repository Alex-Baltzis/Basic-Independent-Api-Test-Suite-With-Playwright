import { APIRequestContext, APIResponse } from '@playwright/test';
import logger from '../../logger';
import { ErrorResponse, ListCasesParams } from '../interfaces';

export class BaseApiClient {
  constructor(
    protected ctx: APIRequestContext,
    protected baseURL: string,
  ) {}

    protected async postRawJson(path: string, body: unknown): Promise<APIResponse> {
      return this.ctx.post(`${this.baseURL}${path}`, { data: body as Record<string, unknown> });
    }
  
    protected async patchRawJson(path: string, body: unknown): Promise<APIResponse> {
      return this.ctx.patch(`${this.baseURL}${path}`, { data: body as Record<string, unknown> });
    }
  
    protected parseError(res: APIResponse): Promise<ErrorResponse> {
      return res.json();
    }
  
    protected buildQuery(params?: ListCasesParams): string {
      if (!params) return '';
      const parts: string[] = [];
      if (params.owner !== undefined) parts.push(`owner=${encodeURIComponent(params.owner)}`);
      if (params.limit !== undefined) parts.push(`limit=${params.limit}`);
      if (params.cursor !== undefined) parts.push(`cursor=${encodeURIComponent(params.cursor)}`);
      if (params.delay !== undefined) parts.push(`delay=${params.delay}`);
      return parts.join('&');
    }
  
    protected logOnFailure(operation: string, res: APIResponse): void {
      if (res.status() >= 400) {
        logger.debug({ operation, status: res.status() }, 'API responded with error status');
      }
    }
  }
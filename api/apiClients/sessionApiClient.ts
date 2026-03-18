import { APIRequestContext, APIResponse } from '@playwright/test';
import { SessionResponse } from '../interfaces';
import { BaseApiClient } from './baseApiClient';

/**
 * API client for the Sessions API.
 */
export class SessionApiClient extends BaseApiClient {
  constructor(
    ctx: APIRequestContext,
    baseURL: string,
  ) {
    super(ctx, baseURL);
  }

  async createSessionRaw(): Promise<APIResponse> {
    return this.ctx.post(`${this.baseURL}/sessions`);
  }

  async createSession(): Promise<SessionResponse> {
    const res = await this.createSessionRaw();
    this.logOnFailure('POST /sessions', res);
    return res.json();
  }
}

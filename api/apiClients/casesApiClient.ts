import { APIRequestContext, APIResponse } from '@playwright/test';
import {
  CreateCaseRequest,
  UpdateCaseRequest,
  ListCasesParams,
  Case,
  CreateCaseResponse,
  CaseListResponse,
} from '../interfaces';
import { BaseApiClient } from './baseApiClient';

/**
 * API client for the Cases API.
 */
export class CasesApiClient extends BaseApiClient {
  constructor(
    ctx: APIRequestContext,
    baseURL: string,
  ) {
    super(ctx, baseURL);
  }

  async createCaseRaw(body: CreateCaseRequest): Promise<APIResponse> {
    return this.ctx.post(`${this.baseURL}/cases`, { data: body });
  }

  async createCase(body: CreateCaseRequest): Promise<CreateCaseResponse> {
    const res = await this.createCaseRaw(body);
    this.logOnFailure('POST /cases', res);
    return res.json();
  }

  async getCaseRaw(id: string): Promise<APIResponse> {
    return this.ctx.get(`${this.baseURL}/cases/${id}`);
  }

  async getCase(id: string): Promise<Case> {
    const res = await this.getCaseRaw(id);
    this.logOnFailure(`GET /cases/${id}`, res);
    return res.json();
  }

  async listCasesRaw(params?: ListCasesParams): Promise<APIResponse> {
    const query = this.buildQuery(params);
    const url = query ? `${this.baseURL}/cases?${query}` : `${this.baseURL}/cases`;
    return this.ctx.get(url);
  }

  async listCases(params?: ListCasesParams): Promise<CaseListResponse> {
    const res = await this.listCasesRaw(params);
    this.logOnFailure('GET /cases', res);
    return res.json();
  }

  async updateCaseRaw(id: string, body: UpdateCaseRequest): Promise<APIResponse> {
    return this.ctx.patch(`${this.baseURL}/cases/${id}`, { data: body });
  }

  async updateCase(id: string, body: UpdateCaseRequest): Promise<Case> {
    const res = await this.updateCaseRaw(id, body);
    this.logOnFailure(`PATCH /cases/${id}`, res);
    return res.json();
  }

  async deleteCaseRaw(id: string): Promise<APIResponse> {
    return this.ctx.delete(`${this.baseURL}/cases/${id}`);
  }

  async deleteCase(id: string): Promise<void> {
    const res = await this.deleteCaseRaw(id);
    this.logOnFailure(`DELETE /cases/${id}`, res);
  }
}
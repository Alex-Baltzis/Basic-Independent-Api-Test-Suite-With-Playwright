export interface Case {
  id: string;
  name: string;
  owner?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCaseRequest {
  name: string;
  owner?: string;
}

export interface UpdateCaseRequest {
  name?: string;
  owner?: string;
}

export interface ListCasesParams {
  owner?: string;
  limit?: number;
  cursor?: string;
  delay?: number;
}

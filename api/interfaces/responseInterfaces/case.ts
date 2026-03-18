interface Case {
  id: string;
  name: string;
  owner?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCaseResponse {
  id: string;
  name: string;
  owner?: string;
  created_at: string;
  updated_at: string;
}

export interface CaseListResponse {
  cases: Case[];
  next_cursor?: string;
  has_more: boolean;
}
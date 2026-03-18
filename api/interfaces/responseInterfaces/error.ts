export interface ErrorResponse {
    error: string;
    code?: string;
    details?: Record<string, string>;
  }
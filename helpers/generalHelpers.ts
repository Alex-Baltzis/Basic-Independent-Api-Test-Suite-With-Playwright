
export function uniqueSuffix(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }
  
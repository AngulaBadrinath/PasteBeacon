export interface HealthCheckResponse {
  ok: boolean;
}

export interface CreatePasteInput {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
}

export interface CreatePasteResponse {
  id: string;
  url: string;
}

export interface PasteApiResponse {
  content: string;
  remaining_views: number | null;
  expires_at: string | null;
}

export interface ApiErrorResponse {
  error: string;
  details?: string[];
}

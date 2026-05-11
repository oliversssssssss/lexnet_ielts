import type { ApiErrorResponse } from '@lexnet/shared-types';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response?: ApiErrorResponse
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiRequestOptions = RequestInit & {
  query?: Record<string, string | number | boolean | undefined | null>;
  json?: unknown;
};

const DEFAULT_API_BASE_URL = 'http://localhost:3001/api';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL;

export async function apiClient<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const url = new URL(path, `${API_BASE_URL}/`);

  try {
    if (options.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const hasBody = options.json !== undefined || options.body !== undefined;
    const response = await fetch(url.toString(), {
      ...options,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {})
      },
      body: options.json !== undefined ? JSON.stringify(options.json) : options.body,
      cache: 'no-store'
    });

    const contentType = response.headers.get('content-type') ?? '';
    const payload = contentType.includes('application/json') ? await response.json() : await response.text();

    if (!response.ok) {
      const errorResponse = typeof payload === 'object' && payload !== null ? (payload as ApiErrorResponse) : undefined;
      const message = errorResponse?.message ?? response.statusText;

      throw new ApiError(message || 'API request failed', response.status, errorResponse);
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    const baseUrlSource = process.env.NEXT_PUBLIC_API_BASE_URL ? 'NEXT_PUBLIC_API_BASE_URL' : 'fallback default';
    throw new ApiError(
      `Unable to reach API at ${API_BASE_URL}. Check that the API is running and ${baseUrlSource} is set correctly.`,
      0
    );
  }
}

export function getApiErrorMessage(error: unknown, fallback = 'Request failed') {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export function getApiErrorDetails(error: unknown) {
  if (error instanceof ApiError) {
    return error.response?.details ?? [];
  }

  return [];
}

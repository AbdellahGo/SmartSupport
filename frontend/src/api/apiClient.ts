import type { ApiErrorPayload } from '../types/api';

const CSRF_COOKIE_NAME = 'csrf_token';
const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

let inMemoryCsrfToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly isNetworkError: boolean;

  constructor(
    status: number,
    code: string,
    message: string,
    isNetworkError = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
  }
}

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

function readCookieValue(cookieName: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) {
    return null;
  }

  const encodedName = `${encodeURIComponent(cookieName)}=`;
  const cookies = document.cookie.split(';');
  for (const cookieEntry of cookies) {
    const trimmed = cookieEntry.trim();
    if (trimmed.startsWith(encodedName)) {
      const value = trimmed.slice(encodedName.length);
      return value.length > 0 ? decodeURIComponent(value) : null;
    }
  }
  return null;
}

export function getCsrfToken(): string | null {
  if (inMemoryCsrfToken) {
    return inMemoryCsrfToken;
  }
  return readCookieValue(CSRF_COOKIE_NAME);
}

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  skipAuthRedirect?: boolean;
}

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }
  const errorObject = (value as { error: unknown }).error;
  return (
    typeof errorObject === 'object' &&
    errorObject !== null &&
    'code' in errorObject &&
    'message' in errorObject &&
    typeof (errorObject as { code: unknown }).code === 'string' &&
    typeof (errorObject as { message: unknown }).message === 'string'
  );
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  let serializedBody: string | undefined;
  // Never send Content-Type: application/json without a body to avoid Fastify empty JSON body errors.
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    serializedBody = JSON.stringify(options.body);
  }

  if (MUTATING_METHODS.has(method)) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers,
      body: serializedBody,
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.',
      true
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  let parsedBody: unknown = null;
  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect && unauthorizedHandler) {
      unauthorizedHandler();
    }

    if (isApiErrorPayload(parsedBody)) {
      throw new ApiError(
        response.status,
        parsedBody.error.code,
        parsedBody.error.message
      );
    }

    throw new ApiError(
      response.status,
      'HTTP_ERROR',
      'Une erreur est survenue lors du traitement de la requête.'
    );
  }

  return parsedBody as T;
}

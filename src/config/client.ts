import { getToken } from '@/features/auth/utils/token';

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL is missing from the environment variables');
}

/**
 * The server answered, with an error status. `code` is the server's own name
 * for the problem, e.g. "EMAIL_EXIST": see i18n/locales for what each one says.
 */
export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string) {
    super(code);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** The request never got an answer: no connection, server unreachable... */
export class NetworkError extends Error {
  constructor() {
    super('Network request failed');
    this.name = 'NetworkError';
  }
}

export const isApiError = (error: unknown, code: string): boolean => error instanceof ApiError && error.code === code;

async function readErrorCode(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: { code?: string } };
    return body.error?.code ?? 'INTERNAL_ERROR';
  } catch {
    return 'INTERNAL_ERROR';
  }
}

async function send<T>(endpoint: string, options: RequestInit): Promise<T> {
  const token = await getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      credentials: 'include',
      ...options,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
  } catch {
    throw new NetworkError();
  }
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorCode(response));
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const request = (method: Method) => <T>(endpoint: string, body?: unknown) =>
  send<T>(endpoint, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

export const api = {
  get: request('GET'),
  post: request('POST'),
  put: request('PUT'),
  patch: request('PATCH'),
  delete: request('DELETE'),
  // No Content-Type: the browser sets it itself, with the multipart boundary.
  upload: <T>(endpoint: string, body: FormData) => send<T>(endpoint, { method: 'POST', body }),
};

/** "?a=1&b=2", leaving out what is empty. */
export function toQuery(values: Record<string, string | number | boolean | string[] | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query && `?${query}`;
}

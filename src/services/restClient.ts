import { AUTHORIZATION_HEADER } from '../constants/authConstant';
import { API_BASE } from '../constants/urls';
import { getAuthorizedToken } from '../utils/session';

interface RestResponseBody<T> {
  data?: T;
  message?: string;
  errors?: unknown;
}

export async function restFetch<T = unknown>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<{ data?: T; message?: string; errors?: unknown }> {
  const { skipAuth, ...init } = options;
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (!skipAuth) {
    const token = getAuthorizedToken();
    if (token) headers[AUTHORIZATION_HEADER] = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...init, headers });
  const json = (await res.json().catch(() => ({}))) as RestResponseBody<T>;
  if (!res.ok) {
    return {
      message: json.message ?? res.statusText,
      errors: json.errors,
    };
  }
  return { data: json.data ?? (json as T), message: json.message };
}

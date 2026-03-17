import { DocumentNode, print } from 'graphql';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { COOKIE_STORAGE_KEY } from '~/constants/cookieName';
import { GRAPHQL_API } from '~/constants/urls';
import { LOGIN, LOGIN_WITH_GOOGLE, REGISTER } from '~/graphql/mutations/auth';
import { client } from '~/services/apollo/client';
import { restFetch } from '~/services/restClient';

const TOKEN_EXPIRES_DAYS = 10;
const VERIFY_EXPIRES_MS = 30 * 60 * 1000;

interface AuthUser {
  id?: string;
  email?: string;
  fullName?: string;
  provider?: string;
  createdAt?: string;
}

interface AuthPayloadResponse {
  token?: string;
  user?: AuthUser;
}

interface AuthGraphQlResponse<ResponseKey extends string> {
  code?: number | string;
  message?: string;
  data?: Record<ResponseKey, AuthPayloadResponse | undefined>;
  errors?: Array<{
    message?: string;
    extensions?: {
      code?: number | string;
    };
  }>;
}

const setToken = (token: string, expires?: number) => {
  const options = expires ? { expires: new Date(expires) } : { expires: TOKEN_EXPIRES_DAYS };
  Cookies.set(AUTH_TOKEN_COOKIE, token, options);
  Cookies.set(COOKIE_STORAGE_KEY.DESK_LANG, token, options);
};

function getAuthError<ResponseKey extends string>(response?: AuthGraphQlResponse<ResponseKey>) {
  if (!response) return null;

  if (response.message) {
    return {
      code: response.code,
      message: response.message,
    };
  }

  const graphQLError = response.errors?.[0];
  if (!graphQLError?.message) return null;

  return {
    code: graphQLError.extensions?.code,
    message: graphQLError.message,
  };
}

async function executeAuthMutation<ResponseKey extends string>(
  mutation: DocumentNode,
  responseKey: ResponseKey,
  variables: Record<string, unknown>,
  fallbackMessage: string
) {
  const response = await fetch(GRAPHQL_API, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: print(mutation),
      variables,
    }),
  });

  const payload = (await response.json().catch(() => undefined)) as AuthGraphQlResponse<ResponseKey> | undefined;
  const error = getAuthError(payload);

  if (!response.ok || error) {
    return {
      success: false as const,
      code: error?.code,
      message: error?.message ?? fallbackMessage,
    };
  }

  const data = payload?.data?.[responseKey];
  if (!data?.token) {
    return { success: false as const, message: fallbackMessage };
  }

  setToken(data.token);
  return {
    success: true as const,
    user: data.user,
  };
}

export const login = async (email: string, password: string) =>
  executeAuthMutation(LOGIN, 'login', { email, password }, 'Login failed');

export async function loginWithGoogle(idToken: string) {
  return executeAuthMutation(LOGIN_WITH_GOOGLE, 'loginWithGoogle', { idToken }, 'Google sign-in failed');
}

export async function register(fullName: string, email: string, password: string) {
  return executeAuthMutation(REGISTER, 'register', { fullName, email, password }, 'Register failed');
}

export async function verifyCode(codeId: string) {
  const { data, message } = await restFetch<{ access_token: string }>('/auth/verify-code', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ codeId }),
  });
  if (message === 'Success' && data?.access_token) {
    const expiresAt = Date.now() + VERIFY_EXPIRES_MS;
    setToken(data.access_token, expiresAt);
    return { success: true };
  }
  return { success: false };
}

export function setAuthToken(token: string, expires?: number) {
  setToken(token, expires);
}

export function clearAuth() {
  Cookies.remove(AUTH_TOKEN_COOKIE);
  Cookies.remove(COOKIE_STORAGE_KEY.DESK_LANG);
  client.clearStore().catch(() => undefined);
}

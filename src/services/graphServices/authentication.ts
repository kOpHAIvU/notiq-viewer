import Cookies from 'js-cookie';

import { client } from '../../apollo';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { COOKIE_STORAGE_KEY } from '../../constants/cookieName';
import { USE_GRAPHQL } from '../../constants/graphConstant';
import { LOGIN, REGISTER, SEND_VERIFICATION_LINK, VERIFY_CODE } from '../../graphql/AuthGraph';
import { restFetch } from '../restClient';

const TOKEN_EXPIRES_DAYS = 10;
const VERIFY_EXPIRES_MS = 30 * 60 * 1000;

function setToken(token: string, expires?: number) {
  const options = expires ? { expires: new Date(expires) } : { expires: TOKEN_EXPIRES_DAYS };
  Cookies.set(AUTH_TOKEN_COOKIE, token, options);
  Cookies.set(COOKIE_STORAGE_KEY.DESK_LANG, token, options);
}

export async function login(gmail: string, password: string) {
  if (USE_GRAPHQL) {
    const res = await client.mutate({
      mutation: LOGIN,
      variables: { gmail, password },
    });
    const data = res.data?.login;
    if (data?.message === 'Success' && data?.data?.access_token) {
      setToken(data.data.access_token);
      return { success: true };
    }
    return {
      success: false,
      message: (res.errors?.[0] as any)?.message ?? data?.message ?? 'Login failed',
    };
  }
  const { data, message } = await restFetch<{ access_token: string }>('/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ gmail, password }),
  });
  if (message !== 'Success' || !data?.access_token) {
    return { success: false, message: message ?? 'Login failed' };
  }
  setToken(data.access_token);
  return { success: true };
}

export async function register(fullName: string, gmail: string, password: string) {
  if (USE_GRAPHQL) {
    const res = await client.mutate({
      mutation: REGISTER,
      variables: { fullName, gmail, password },
    });
    const data = res.data?.register;
    if (data?.message === 'Success') return { success: true };
    return {
      success: false,
      message: (res.errors?.[0] as any)?.message ?? data?.message ?? 'Register failed',
    };
  }
  const { message } = await restFetch('/auth/register', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ fullName, gmail, password }),
  });
  if (message === 'Success') return { success: true };
  return { success: false, message: message ?? 'Register failed' };
}

export async function sendVerificationLink(fullName: string, gmail: string, password: string) {
  if (USE_GRAPHQL) {
    await client.mutate({
      mutation: SEND_VERIFICATION_LINK,
      variables: { fullName, gmail, password },
    });
    return;
  }
  await restFetch('/auth/send-link', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ fullName, gmail, password }),
  });
}

export async function verifyCode(codeId: string) {
  if (USE_GRAPHQL) {
    const res = await client.mutate({
      mutation: VERIFY_CODE,
      variables: { codeId },
    });
    const data = res.data?.verifyCode;
    if (data?.message === 'Success' && data?.data?.access_token) {
      const expiresAt = Date.now() + VERIFY_EXPIRES_MS;
      setToken(data.data.access_token, expiresAt);
      return { success: true };
    }
    return { success: false };
  }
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
  void client.clearStore();
}

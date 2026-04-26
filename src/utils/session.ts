import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '../constants/authConstant';

export function getAuthorizedToken(): string | undefined {
  return Cookies.get(AUTH_TOKEN_COOKIE) ?? undefined;
}

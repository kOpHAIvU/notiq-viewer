import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '../constants/authConstant';
import { COOKIE_STORAGE_KEY } from '../constants/cookieName';

export function getAuthorizedToken(): string | undefined {
  return Cookies.get(AUTH_TOKEN_COOKIE) ?? Cookies.get(COOKIE_STORAGE_KEY.DESK_LANG) ?? undefined;
}

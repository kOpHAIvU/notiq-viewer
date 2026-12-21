import { NEXT_PARAM, ROUTERS } from '~/constants/routers';

/** The sign-in URL that comes back to `path` afterwards. */
export const getSignInPath = (path: string) => `${ROUTERS.SIGN_IN}?${NEXT_PARAM}=${encodeURIComponent(path)}`;

/**
 * Where to go after signing in, from the sign-in page's query string. Only same-origin paths: anything that could
 * leave the app (`https://…`, `//host`, `/\host`) goes to the home page instead.
 */
export function getNextPath(search: string): string {
  const next = new URLSearchParams(search).get(NEXT_PARAM);
  if (!next?.startsWith('/')) return ROUTERS.HOME;

  try {
    const url = new URL(next, window.location.origin);
    // `/..//host` stays on this origin but normalises to the path `//host`, which a router reads as another site.
    if (url.origin !== window.location.origin || url.pathname.startsWith('//')) return ROUTERS.HOME;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return ROUTERS.HOME;
  }
}

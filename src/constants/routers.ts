export const ROUTERS = {
  HOME: '/',
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
  PAGE: (id: string) => `/p/${id}`,
};

/** Query param on the sign-in page: where to go after signing in. */
export const NEXT_PARAM = 'next';

/** The page a path opens: `/p/abc` → `abc`. */
export const getPageIdFromPath = (pathname: string): string | undefined =>
  pathname.startsWith('/p/') ? pathname.split('/')[2] : undefined;

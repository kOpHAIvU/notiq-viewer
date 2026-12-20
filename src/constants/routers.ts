export const ROUTERS = {
  HOME: '/',
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
  PAGE: (id: string) => `/p/${id}`,
};

/** Query param on the sign-in page: where to go after signing in. */
export const NEXT_PARAM = 'next';

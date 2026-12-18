import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { ROUTERS } from '~/constants/routers';
import { clearUser } from '~/features/user/userSlice';
import { useAppDispatch } from '~/reduxStore/hooks';
import { clearAuth } from '~/services/graphServices';

/** Clears the token, the cached user and Apollo's cache, then goes to the sign-in page. */
export function useSignOut() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(() => {
    clearAuth();
    dispatch(clearUser());
    router.push(ROUTERS.SIGN_IN);
  }, [dispatch, router]);
}

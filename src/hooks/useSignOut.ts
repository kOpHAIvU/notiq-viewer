import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { ROUTERS } from '~/constants/routers';
import { clearUser } from '~/features/user/userSlice';
import { useAppDispatch } from '~/reduxStore/hooks';
import { clearAuth } from '~/services/graphServices';
import { clearPageStore } from '~/services/pageStore';
import { dropUnsaved, flushUnsaved, hasUnsavedChanges } from '~/utils/unsavedChanges';

/** The longest signing out waits for the last changes to be saved. */
const SAVE_TIMEOUT = 3_000;

/**
 * Saves what was just typed, then clears the drafts on this device, the token, the cached user and Apollo's cache, and
 * goes to the sign-in page.
 */
export function useSignOut() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(async () => {
    if (hasUnsavedChanges()) {
      await Promise.race([flushUnsaved(), new Promise((resolve) => setTimeout(resolve, SAVE_TIMEOUT))]);
    }
    dropUnsaved();
    void clearPageStore();
    clearAuth();
    dispatch(clearUser());
    router.push(ROUTERS.SIGN_IN);
  }, [dispatch, router]);
}

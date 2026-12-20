import { useCallback, useEffect, useState } from 'react';

import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import type { PageChanges } from '~/interfaces/page.interface';
import { applyPageChanges, updatePage } from '~/services/graphServices';
import { getErrorCode } from '~/utils/graphqlError';

import { createPageSaver, type SaveStatus } from '../pageSaver';

const GONE_CODES: (number | undefined)[] = [PAGE_ERROR_CODE.PAGE_NOT_FOUND, PAGE_ERROR_CODE.PAGE_IN_TRASH];

/** Optimistic saving of one page's title, icon, favorite and width. `onGone`: deleted or trashed somewhere else. */
export function usePageSaver(pageId: string, onGone: () => void) {
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [saver] = useState(() =>
    createPageSaver({
      onStatus: setStatus,
      save: async (changes) => {
        try {
          await updatePage(pageId, changes);
        } catch (error) {
          if (!GONE_CODES.includes(getErrorCode(error))) throw error;
          onGone();
        }
      },
    }),
  );

  useEffect(() => {
    const flush = () => {
      void saver.flush();
    };
    window.addEventListener('online', flush);
    document.addEventListener('visibilitychange', flush); // the tab may be closing
    return () => {
      window.removeEventListener('online', flush);
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, [saver]);

  const save = useCallback(
    (changes: PageChanges, delay?: number) => {
      applyPageChanges(pageId, changes);
      saver.schedule(changes, delay);
    },
    [pageId, saver],
  );

  return { status, save, flush: saver.flush };
}

import { useCallback, useEffect, useEffectEvent, useState } from 'react';

import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import type { PageChanges } from '~/interfaces/page.interface';
import { applyPageChanges, updatePage } from '~/services/graphServices';
import { readChanges, writeChanges } from '~/services/pageStore';
import { getErrorCode } from '~/utils/graphqlError';
import { flushUnsaved, hasUnsavedChanges } from '~/utils/unsavedChanges';

import { createPageSaver, type SaveStatus } from '../pageSaver';

type Listener = { onStatus: (status: SaveStatus) => void; onGone: () => void };

function createFieldSaver(pageId: string) {
  let listener: Listener | null = null;
  let status: SaveStatus = 'saved';
  const saver = createPageSaver<PageChanges>({
    merge: (older, newer) => ({ ...older, ...newer }),
    save: (changes) => updatePage(pageId, changes),
    persist: (changes) => {
      void writeChanges(pageId, changes);
    },
    onStatus: (next) => {
      status = next;
      listener?.onStatus(next);
    },
    onGone: (error) => {
      if (getErrorCode(error) === PAGE_ERROR_CODE.PAGE_NOT_FOUND) void writeChanges(pageId, null);
      listener?.onGone();
    },
  });

  return {
    ...saver,
    getStatus: () => status,
    listen(next: Listener) {
      listener = next;
      return () => {
        listener = null;
      };
    },
  };
}

/** Kept while unsaved, so a page left offline and opened again doesn't get a second queue. */
const savers = new Map<string, ReturnType<typeof createFieldSaver>>();

function getFieldSaver(pageId: string) {
  const left = savers.get(pageId);
  return left?.isDirty() ? left : createFieldSaver(pageId);
}

/** Optimistic saving of one page's title, icon, favorite and width. `onGone`: deleted or trashed somewhere else. */
export function usePageSaver(pageId: string, readOnly: boolean, onGone: () => void) {
  const [saver] = useState(() => getFieldSaver(pageId));
  const [status, setStatus] = useState<SaveStatus>(saver.getStatus);
  const handleGone = useEffectEvent(onGone);

  const save = useCallback(
    (changes: PageChanges, delay?: number) => {
      applyPageChanges(pageId, changes);
      saver.schedule(changes, delay);
    },
    [pageId, saver],
  );

  useEffect(() => {
    savers.set(pageId, saver);
    const unlisten = saver.listen({ onStatus: setStatus, onGone: () => handleGone() });
    return () => {
      unlisten();
      void saver.flush();
      if (!saver.isDirty()) savers.delete(pageId);
    };
  }, [pageId, saver]);

  // What an earlier visit couldn't send before the tab was closed.
  useEffect(() => {
    if (readOnly) return undefined;
    let cancelled = false;
    void readChanges(pageId).then((left) => {
      if (left && !cancelled && !saver.isDirty()) save(left);
    });
    return () => {
      cancelled = true;
    };
  }, [pageId, readOnly, save, saver]);

  return { status, save, flush: saver.flush };
}

/** Sends everything unsaved, titles and text, when the connection is back or the tab may be closing. */
export function useFlushOnLeave() {
  useEffect(() => {
    const flush = () => {
      void flushUnsaved();
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) event.preventDefault();
    };
    window.addEventListener('online', flush);
    window.addEventListener('beforeunload', warn);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('online', flush);
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);
}

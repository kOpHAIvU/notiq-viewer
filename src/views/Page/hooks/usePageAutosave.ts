import { toast } from '@vulh/dsys';
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';

import { PAGE_ERROR_TRANSLATION_KEY } from '~/constants/pageErrors';
import { useTranslation } from '~/hooks/useTranslation';

import { createPageDocument, type PageDocument } from '../pageDocument';

/** Pages opened in this tab. One left with unsaved text goes on saving, and is picked up again when it's reopened. */
const documents = new Map<string, PageDocument>();

function getDocument(pageId: string) {
  const left = documents.get(pageId);
  return left?.isDirty() ? left : createPageDocument(pageId);
}

/** Loads and saves the body of one page. `onGone`: deleted or trashed somewhere else. */
export function usePageAutosave(pageId: string, readOnly: boolean, onGone: () => void) {
  const { t } = useTranslation();
  const [document] = useState(() => getDocument(pageId));
  const state = useSyncExternalStore(document.subscribe, document.getState, document.getState);

  const handleGone = useEffectEvent(onGone);
  const showRestored = useEffectEvent(() => toast(t('page.save.restored')));
  const showSanitised = useEffectEvent(() => toast(t('page.save.sanitised')));
  const showRefused = useEffectEvent((code: number) => {
    // One toast, however often it's tried again.
    toast.error(t('page.save.error'), { id: 'save-refused', description: t(PAGE_ERROR_TRANSLATION_KEY[code]) });
  });

  useEffect(() => {
    documents.set(pageId, document);
    const close = document.open(readOnly, {
      onGone: () => handleGone(),
      onRestored: () => showRestored(),
      onSanitised: () => showSanitised(),
      onRefused: (code) => showRefused(code),
    });
    return () => {
      close();
      if (!document.isDirty()) documents.delete(pageId);
    };
  }, [document, pageId, readOnly]);

  return {
    ...state,
    change: document.change,
    flush: document.flush,
    retryLoad: document.retryLoad,
    discard: document.discard,
  };
}

import { useEffect } from 'react';

import { findBlockElement } from './blockCommands';
import { getBlockIdFromHash } from './links';
import type { NotiqEditor } from './schema';

/** Opening `/p/<id>#block-<blockId>` scrolls to that block and highlights it for a moment. */
export function useBlockLink(editor: NotiqEditor) {
  useEffect(() => {
    const show = () => {
      const blockId = getBlockIdFromHash(window.location.hash);
      const element = blockId && findBlockElement(editor, blockId);
      if (!element) return;
      element.scrollIntoView({ block: 'center' });
      element.animate([{ backgroundColor: 'var(--accent)' }, { backgroundColor: 'transparent' }], {
        duration: 2000,
        easing: 'ease-in',
      });
    };
    show();
    window.addEventListener('hashchange', show);
    return () => window.removeEventListener('hashchange', show);
  }, [editor]);
}

import { toast } from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import { createPage } from '~/services/graphServices';
import { expandPages } from '~/utils/expandedPages';

interface CreateOptions {
  /** `null` for a root page. */
  parentId?: string | null;
  title?: string;
}

/** Creates a page and opens it right away, before the server has answered. */
export function useCreatePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const busy = useRef(false);

  const create = useCallback(
    async ({ parentId = null, title }: CreateOptions = {}) => {
      if (busy.current) return;
      busy.current = true;
      setCreating(true);
      let path = '';
      try {
        const { page, saved } = await createPage({ parentId, title });
        if (parentId) expandPages([parentId]);
        path = ROUTERS.PAGE(page.id);
        router.push(path);
        await saved;
      } catch {
        toast.error(t('workspace.createError'));
        // Still on the page that couldn't be made: leave it.
        if (path && window.location.pathname === path) {
          router.replace(parentId ? ROUTERS.PAGE(parentId) : ROUTERS.HOME);
        }
      } finally {
        busy.current = false;
        setCreating(false);
      }
    },
    [router, t],
  );

  return { create, creating };
}

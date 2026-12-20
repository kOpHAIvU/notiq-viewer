import { toast } from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import { createPage } from '~/services/graphServices';

/** Creates an untitled root page and opens it. */
export function useCreatePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const busy = useRef(false);

  const create = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setCreating(true);
    try {
      const page = await createPage();
      router.push(ROUTERS.PAGE(page.id));
    } catch {
      toast.error(t('workspace.createError'));
    } finally {
      busy.current = false;
      setCreating(false);
    }
  }, [router, t]);

  return { create, creating };
}

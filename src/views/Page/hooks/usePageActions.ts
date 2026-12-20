import { toast } from '@vulh/dsys';
import { useRouter } from 'next/navigation';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page } from '~/interfaces/page.interface';
import { deletePageForever, duplicatePage, getChildPages, restorePage, trashPage } from '~/services/graphServices';

const UNDO_DURATION = 10_000;

/** Where to go once a page is in Trash: its parent, else the root page before it, else `/`. */
async function getPathAfterTrash({ parentId, position }: Page) {
  if (parentId) return ROUTERS.PAGE(parentId);
  const rootPages = await getChildPages(null).catch(() => []);
  const previous = rootPages.findLast((sibling) => sibling.position < position);
  return previous ? ROUTERS.PAGE(previous.id) : ROUTERS.HOME;
}

/** The page menu's actions and the trash banner's. Each reports its result with a toast. */
export function usePageActions(page: Page, flushChanges: () => Promise<void>) {
  const { t } = useTranslation();
  const router = useRouter();
  const path = ROUTERS.PAGE(page.id);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      toast.success(t('page.menu.linkCopied'));
    } catch {
      toast.error(t('page.menu.copyError'));
    }
  };

  const duplicate = async () => {
    try {
      await flushChanges(); // the copy is made from what the server has
      const copy = await duplicatePage(page.id);
      router.push(ROUTERS.PAGE(copy.id));
      toast.success(t('page.menu.duplicated'));
    } catch {
      toast.error(t('page.menu.duplicateError'));
    }
  };

  const restore = async () => {
    try {
      await restorePage(page.id);
      router.push(path);
      toast.success(t('trash.restored'));
    } catch {
      toast.error(t('trash.restoreError'));
    }
  };

  const trash = async () => {
    try {
      await flushChanges(); // a trashed page refuses changes
      await trashPage(page.id);
    } catch {
      toast.error(t('trash.trashError'));
      return;
    }
    toast(t('trash.moved'), {
      duration: UNDO_DURATION,
      action: {
        label: t('trash.undo'),
        onClick: () => {
          void restore();
        },
      },
    });
    router.push(await getPathAfterTrash(page));
  };

  const deleteForever = async () => {
    try {
      await deletePageForever(page.id);
      router.replace(ROUTERS.HOME);
    } catch {
      toast.error(t('trash.deleteError'));
    }
  };

  return { copyLink, duplicate, trash, restore, deleteForever };
}

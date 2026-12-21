import { toast } from '@vulh/dsys';
import { usePathname, useRouter } from 'next/navigation';

import { PAGE_ERROR_TRANSLATION_KEY } from '~/constants/pageErrors';
import { getPageIdFromPath, ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page, PageChanges, PageRow } from '~/interfaces/page.interface';
import {
  changePage,
  deletePageForever,
  duplicatePage,
  getChildPages,
  isInSubtree,
  movePageTo,
  restorePage,
  trashPage,
} from '~/services/graphServices';
import { getErrorCode } from '~/utils/graphqlError';

const UNDO_DURATION = 10_000;

type PageInTree = Pick<Page, 'id' | 'parentId' | 'position'>;

const nothingToFlush = () => Promise.resolve();

/** Where to go once a page is in Trash: its parent, else the root page before it, else `/`. */
async function getPathAfterTrash({ parentId, position }: PageInTree) {
  if (parentId) return ROUTERS.PAGE(parentId);
  const rootPages = await getChildPages(null, 'cache-first').catch(() => []);
  const previous = rootPages.findLast((sibling) => sibling.position < position);
  return previous ? ROUTERS.PAGE(previous.id) : ROUTERS.HOME;
}

/**
 * What the page menu, the sidebar's row menu and Trash can do to a page. Failures show as a toast.
 * `flushChanges` first saves what's still being typed on the open page.
 */
export function usePageActions(flushChanges: () => Promise<void> = nothingToFlush) {
  const { t } = useTranslation();
  const router = useRouter();
  const openId = getPageIdFromPath(usePathname());
  const isOpen = (id: string) => Boolean(openId && isInSubtree(openId, id));

  const showError = (message: string, error: unknown) => {
    const reason = PAGE_ERROR_TRANSLATION_KEY[getErrorCode(error) ?? 0];
    toast.error(message, { description: reason && t(reason) });
  };

  const copyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ROUTERS.PAGE(id)}`);
      toast.success(t('page.menu.linkCopied'));
    } catch {
      toast.error(t('page.menu.copyError'));
    }
  };

  const duplicate = async ({ id }: Pick<Page, 'id'>) => {
    try {
      await flushChanges(); // the copy is made from what the server has
      const copy = await duplicatePage(id);
      router.push(ROUTERS.PAGE(copy.id));
      toast.success(t('page.menu.duplicated'));
    } catch (error) {
      showError(t('page.menu.duplicateError'), error);
    }
  };

  const restore = async ({ id, parentId }: Pick<Page, 'id' | 'parentId'>, { open = false } = {}) => {
    try {
      const page = await restorePage(id);
      if (open) router.push(ROUTERS.PAGE(id));
      toast.success(t(parentId && !page.parentId ? 'trash.restoredTopLevel' : 'trash.restored'));
    } catch (error) {
      showError(t('trash.restoreError'), error);
    }
  };

  const trash = async (page: PageInTree) => {
    const wasOpen = isOpen(page.id);
    try {
      await flushChanges(); // a trashed page refuses changes
      await trashPage(page);
    } catch (error) {
      showError(t('trash.trashError'), error);
      return;
    }
    toast(t('trash.moved'), {
      duration: UNDO_DURATION,
      action: {
        label: t('trash.undo'),
        onClick: () => {
          void restore(page, { open: wasOpen });
        },
      },
    });
    if (wasOpen) router.push(await getPathAfterTrash(page));
  };

  const deleteForever = async (id: string) => {
    const wasOpen = isOpen(id);
    try {
      await deletePageForever(id);
      if (wasOpen) router.replace(ROUTERS.HOME);
    } catch (error) {
      showError(t('trash.deleteError'), error);
    }
  };

  /** Renames or (un)stars. `previous` comes back if the server refuses. */
  const change = async (id: string, changes: PageChanges, previous: PageChanges) => {
    try {
      await changePage(id, changes, previous);
    } catch (error) {
      showError(t('page.save.error'), error);
    }
  };

  const moveTo = async (page: PageRow, parentId: string | null, position: string) => {
    try {
      await movePageTo(page, parentId, position);
    } catch (error) {
      showError(t('sidebar.moveError', { title: page.title || t('page.title.untitled') }), error);
    }
  };

  return { copyLink, duplicate, trash, restore, deleteForever, change, moveTo };
}

export type PageActions = ReturnType<typeof usePageActions>;

import { useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow } from '~/interfaces/page.interface';
import { getSiblings, isInSubtree, readChildPages, readPageRow } from '~/services/graphServices';
import { expandPages, getExpandedPages } from '~/utils/expandedPages';
import { clampGap, type DropTarget, type Gap, getDropPosition, getGapTarget, getVisibleRows } from '~/utils/pageTree';

interface DragState {
  page: PageRow;
  /** Null: it can't be dropped where it is now. */
  target: DropTarget | null;
  /** Only when lifted with the keyboard. */
  gap?: Gap;
}

const GAP_STEPS: Record<string, Gap> = {
  ArrowUp: { index: -1, depth: 0 },
  ArrowDown: { index: 1, depth: 0 },
  ArrowLeft: { index: 0, depth: -1 },
  ArrowRight: { index: 0, depth: 1 },
};

const rowsWithout = (id?: string) => getVisibleRows(readChildPages, getExpandedPages(), id);

/** Moving a page through the tree, by pointer or keyboard. */
export function usePageDrag(onMove: (page: PageRow, parentId: string | null, position: string) => Promise<void>) {
  const { t } = useTranslation();
  const [state, setState] = useState<DragState | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const getTitle = (page?: PageRow | null) => page?.title || t('page.title.untitled');

  const announce = (key: string, page: PageRow, target?: DropTarget) => {
    setAnnouncement(
      t(`sidebar.dnd.${key}`, { title: getTitle(page), target: target && getTitle(readPageRow(target.overId)) }),
    );
  };

  const lift = (page: PageRow) => {
    setState({ page, target: null });
    announce('lifted', page);
  };

  const liftWithKeyboard = (page: PageRow) => {
    const rows = rowsWithout();
    const index = rows.findIndex(({ id }) => id === page.id);
    const gap = { index, depth: rows[index]?.depth ?? 0 };
    setState({ page, gap, target: getGapTarget(rowsWithout(page.id), gap) });
    announce('lifted', page);
  };

  const dragOver = (over: DropTarget | null) => {
    if (!state) return;
    const target = over && !isInSubtree(over.overId, state.page.id) ? over : null;
    if (target?.overId === state.target?.overId && target?.zone === state.target?.zone) return;
    setState({ ...state, target });
    announce(target?.zone ?? 'notAllowed', state.page, target ?? undefined);
  };

  const cancel = () => {
    if (!state) return;
    setState(null);
    announce('cancelled', state.page);
  };

  const drop = async () => {
    if (!state) return;
    const { page, target } = state;
    if (!target) {
      cancel();
      return;
    }
    setState(null);
    announce('dropped', page);

    const parentId = target.zone === 'inside' ? target.overId : (readPageRow(target.overId)?.parentId ?? null);

    // Offline and never loaded: treated as empty. The move itself then fails too, and says so.
    const siblings = await getSiblings(parentId).catch(() => []);
    const position = getDropPosition(siblings, page.id, target);
    if (position === null) return;
    if (parentId) expandPages([parentId]);
    await onMove(page, parentId, position);
  };

  /** Arrow keys while lifted. Returns false for any other key. */
  const step = (key: string) => {
    const move = GAP_STEPS[key];
    if (!state?.gap || !move) return false;
    const rows = rowsWithout(state.page.id);
    const gap = clampGap(rows, { index: state.gap.index + move.index, depth: state.gap.depth + move.depth });
    const target = getGapTarget(rows, gap);
    setState({ ...state, gap, target });
    if (target) announce(target.zone, state.page, target);
    return true;
  };

  return {
    page: state?.page,
    target: state?.target ?? null,
    byKeyboard: Boolean(state?.gap),
    announcement,
    lift,
    liftWithKeyboard,
    dragOver,
    step,
    drop,
    cancel,
  };
}

export type PageDrag = ReturnType<typeof usePageDrag>;

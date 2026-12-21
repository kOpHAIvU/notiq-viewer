import { generateKeyBetween } from 'fractional-indexing';

import type { PageRow } from '~/interfaces/page.interface';

/** Where a page lands relative to the row it's dropped on. */
export type DropZone = 'before' | 'after' | 'inside';

export interface DropTarget {
  overId: string;
  zone: DropZone;
}

export interface VisibleRow {
  id: string;
  parentId: string | null;
  depth: number;
}

const EDGE = 0.25;

/** `ratio`: how far down the row the pointer is, 0 to 1. */
export function getDropZone(ratio: number): DropZone {
  if (ratio < EDGE) return 'before';
  return ratio > 1 - EDGE ? 'after' : 'inside';
}

/** The new `position` of a page dropped among `siblings`, or null if it would stay where it is. */
export function getDropPosition(
  siblings: Pick<PageRow, 'id' | 'position'>[],
  movedId: string,
  { overId, zone }: DropTarget,
): string | null {
  const others = siblings.filter(({ id }) => id !== movedId);
  const overIndex = others.findIndex(({ id }) => id === overId);
  let index = others.length;
  if (zone !== 'inside' && overIndex !== -1) index = zone === 'before' ? overIndex : overIndex + 1;
  if (siblings.findIndex(({ id }) => id === movedId) === index) return null;

  const before = index > 0 ? others[index - 1].position : null;
  // Two devices can give siblings the same position; there's no room between those.
  const after = others.slice(index).find(({ position }) => before === null || position > before)?.position ?? null;
  return generateKeyBetween(before, after);
}

/** The rows on screen, top to bottom. `skipId` leaves out a page and everything under it. */
export function getVisibleRows(
  getChildren: (parentId: string | null) => PageRow[] | null,
  expanded: ReadonlySet<string>,
  skipId?: string,
): VisibleRow[] {
  const collect = (parentId: string | null, depth: number): VisibleRow[] =>
    (getChildren(parentId) ?? [])
      .filter(({ id }) => id !== skipId)
      .flatMap(({ id, hasChildren }) => [
        { id, parentId, depth },
        ...(hasChildren && expanded.has(id) ? collect(id, depth + 1) : []),
      ]);
  return collect(null, 0);
}

/** A gap between visible rows (0 = above the first) and how deep the page would be nested there. */
export interface Gap {
  index: number;
  depth: number;
}

/** Keeps a gap inside the list, at a depth that exists there. */
export function clampGap(rows: VisibleRow[], { index, depth }: Gap): Gap {
  const at = Math.min(Math.max(index, 0), rows.length);
  const deepest = at === 0 ? 0 : rows[at - 1].depth + 1;
  const shallowest = rows[at]?.depth ?? 0;
  return { index: at, depth: Math.min(Math.max(depth, shallowest), deepest) };
}

/** The drop a gap stands for. Null when there's nothing to drop next to. */
export function getGapTarget(rows: VisibleRow[], { index, depth }: Gap): DropTarget | null {
  const above = rows.slice(0, index).findLast((row) => row.depth <= depth);
  if (above?.depth === depth) return { overId: above.id, zone: 'after' };

  const next = rows[index];
  if (next?.depth === depth) return { overId: next.id, zone: 'before' };
  return above ? { overId: above.id, zone: 'inside' } : null;
}

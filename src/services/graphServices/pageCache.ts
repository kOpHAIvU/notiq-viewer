import type { DocumentNode } from '@apollo/client';

import { PageRowFields } from '~/graphql/fragments/page.fragment';
import { GET_CHILD_PAGES, GET_FAVORITE_PAGES, GET_PAGE, GET_TRASHED_PAGES } from '~/graphql/queries/page';
import type { Page, PageRef, PageRow } from '~/interfaces/page.interface';
import { cache } from '~/services/apollo/client';

/**
 * The page lists in Apollo's cache. Adding is explicit; pages leave a list by themselves when they're trashed, moved
 * or unstarred (see the type policies in services/apollo/client.ts). Lists that aren't loaded yet are left alone.
 */

const toCacheId = (id: string) => cache.identify({ __typename: 'Page', id });

/** The page as the sidebar shows it, or null if it isn't loaded. */
export const readPageRow = (id: string, optimistic = true): PageRow | null =>
  cache.readFragment<PageRow>(
    { id: toCacheId(id), fragment: PageRowFields, fragmentName: 'PageRowFields' },
    optimistic,
  );

/** Loaded children in order, or null if they aren't loaded. */
export const readChildPages = (parentId: string | null, optimistic = true): PageRow[] | null =>
  cache.readQuery<{ pages: PageRow[] }>({ query: GET_CHILD_PAGES, variables: { parentId } }, optimistic)?.pages ?? null;

/** The page and the pages it's in, root first, as far as they're loaded. */
export function readPathTo(id: string | null): PageRef[] {
  const path: PageRef[] = [];
  let next = id;
  while (next) {
    const page = readPageRow(next);
    if (!page) break;
    path.unshift({ id: page.id, title: page.title });
    next = page.parentId;
  }
  return path;
}

/** True for the page itself and every page under it. */
export function isInSubtree(id: string, rootId: string): boolean {
  if (id === rootId || readPathTo(id).some((page) => page.id === rootId)) return true;
  const open = cache.readQuery<{ page: Page | null }>({ query: GET_PAGE, variables: { id } }, true)?.page;
  return Boolean(open?.ancestors.some((ancestor) => ancestor.id === rootId));
}

function updateList(
  query: DocumentNode,
  field: string,
  change: (pages: PageRow[]) => PageRow[],
  variables?: Record<string, unknown>,
) {
  cache.updateQuery<Record<string, PageRow[]>>({ query, variables }, (data) =>
    data ? { [field]: change(data[field]) } : undefined,
  );
}

const append = (page: PageRow) => (pages: PageRow[]) =>
  pages.some(({ id }) => id === page.id) ? pages : [...pages, page];

const without = (id: string) => (pages: PageRow[]) => pages.filter((page) => page.id !== id);

function setHasChildren(id: string, hasChildren: boolean) {
  cache.modify({ id: toCacheId(id), fields: { hasChildren: () => hasChildren } });
}

/** After a page left `parentId`: hides the caret if that was the last one. */
export function updateHasChildren(parentId: string | null) {
  const children = parentId && readChildPages(parentId, false);
  if (parentId && children) setHasChildren(parentId, children.length > 0);
}

/** For a page known to have no children, so they aren't asked for. */
export function startEmptyChildList(parentId: string) {
  if (readChildPages(parentId)) return;
  cache.writeQuery({ query: GET_CHILD_PAGES, variables: { parentId }, data: { pages: [] } });
}

/** Lists a cached page under its parent. */
export function addToTree(id: string) {
  const page = readPageRow(id, false);
  if (!page) return;
  updateList(GET_CHILD_PAGES, 'pages', append(page), { parentId: page.parentId });
  if (page.parentId) setHasChildren(page.parentId, true);
}

export function removeFromTree(id: string) {
  const parentId = readPageRow(id, false)?.parentId ?? null;
  updateList(GET_CHILD_PAGES, 'pages', without(id), { parentId });
  updateHasChildren(parentId);
}

export function moveInTree(from: Pick<Page, 'id' | 'parentId'>, parentId: string | null, position: string) {
  cache.modify({ id: toCacheId(from.id), fields: { parentId: () => parentId, position: () => position } });
  addToTree(from.id);
  if (from.parentId !== parentId) updateHasChildren(from.parentId);
}

export function addToFavorites(id: string) {
  const page = readPageRow(id, false);
  if (page) updateList(GET_FAVORITE_PAGES, 'favorites', append(page));
}

export function removeFromTrash(id: string) {
  updateList(GET_TRASHED_PAGES, 'trashedPages', without(id));
}

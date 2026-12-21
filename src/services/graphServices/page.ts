import { ApolloError, type DocumentNode, type OperationVariables } from '@apollo/client';
import { generateKeyBetween } from 'fractional-indexing';
import { v7 as uuidv7 } from 'uuid';

import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import {
  CREATE_PAGE,
  DELETE_PAGE_FOREVER,
  DUPLICATE_PAGE,
  MARK_PAGE_OPENED,
  MOVE_PAGE,
  RESTORE_PAGE,
  SAVE_PAGE_CONTENT,
  TRASH_PAGE,
  UPDATE_PAGE,
  UPDATE_PAGE_COVER,
} from '~/graphql/mutations/page';
import { GET_CHILD_PAGES, GET_PAGE, GET_PAGE_CONTENT } from '~/graphql/queries/page';
import type { Page, PageBody, PageChanges, PageRow } from '~/interfaces/page.interface';
import { cache, client } from '~/services/apollo/client';
import { trackCreate } from '~/services/apollo/pendingCreates';
import { clearAssetUrls } from '~/services/assetUrls';
import { getErrorCode, isConnectionError } from '~/utils/graphqlError';

import {
  addToFavorites,
  addToTree,
  isInSubtree,
  moveInTree,
  readPageRow,
  readPathTo,
  removeFromTrash,
  removeFromTree,
  startEmptyChildList,
  updateHasChildren,
} from './pageCache';

// The client defaults to `errorPolicy: 'all'`, which resolves with partial data. Here any error should reject.
const ERROR_POLICY = 'none';

/** Runs a mutation and rejects on any error. */
export async function mutate<Data>(
  mutation: DocumentNode,
  variables: OperationVariables,
  fetchOptions?: RequestInit,
): Promise<Data> {
  const { data } = await client.mutate<Data>({
    mutation,
    variables,
    errorPolicy: ERROR_POLICY,
    context: { fetchOptions },
  });
  if (!data) throw new ApolloError({ errorMessage: 'Empty response' });
  return data;
}

/** The page, or null if it doesn't exist or isn't the user's. */
export async function getPage(id: string): Promise<Page | null> {
  try {
    const { data } = await client.query<{ page: Page | null }>({
      query: GET_PAGE,
      variables: { id },
      errorPolicy: ERROR_POLICY,
      fetchPolicy: 'network-only',
    });
    return data.page;
  } catch (error) {
    if (getErrorCode(error) === PAGE_ERROR_CODE.PAGE_NOT_FOUND) return null;
    throw error;
  }
}

/** The page's document, always from the server. Not cached: only the editor needs it, and a stale one is a conflict. */
export async function getPageContent(id: string): Promise<PageBody> {
  const { data } = await client.query<{ page: { content: PageBody | null } | null }>({
    query: GET_PAGE_CONTENT,
    variables: { id },
    errorPolicy: ERROR_POLICY,
    fetchPolicy: 'no-cache',
  });
  if (!data.page) throw new ApolloError({ errorMessage: 'No such page' });
  return data.page.content ?? { version: 0, blocks: [] }; // nothing was typed yet
}

/** Browsers refuse larger `keepalive` requests: 64 KB for all that run at once, so this leaves room for a title. */
const KEEPALIVE_MAX_BYTES = 50_000;

/** Stores the whole document. `sanitised`: the server removed something, so what it has differs from `blocks`. */
export async function savePageContent(
  id: string,
  expectedVersion: number,
  { blocks, bytes }: { blocks: PageBody['blocks']; bytes: number },
): Promise<{ version: number; sanitised: boolean }> {
  const { data, extensions } = await client.mutate<{ savePageContent: { version: number } }>({
    mutation: SAVE_PAGE_CONTENT,
    variables: { id, expectedVersion, blocks },
    errorPolicy: ERROR_POLICY,
    fetchPolicy: 'no-cache',
    context: { fetchOptions: { keepalive: bytes <= KEEPALIVE_MAX_BYTES } },
  });
  if (!data) throw new ApolloError({ errorMessage: 'Empty response' });
  return { version: data.savePageContent.version, sanitised: Number(extensions?.sanitised) > 0 };
}

/** Children in order, trashed ones excluded. `null` = the root pages. */
export async function getChildPages(
  parentId: string | null,
  fetchPolicy: 'network-only' | 'cache-first' = 'network-only',
): Promise<PageRow[]> {
  const { data } = await client.query<{ pages: PageRow[] }>({
    query: GET_CHILD_PAGES,
    variables: { parentId },
    errorPolicy: ERROR_POLICY,
    fetchPolicy,
  });
  return data.pages;
}

/** Children to place a page among: from the cache when they're there. A page without children isn't asked for them. */
export async function getSiblings(parentId: string | null): Promise<PageRow[]> {
  if (parentId && readPageRow(parentId)?.hasChildren === false) startEmptyChildList(parentId);
  return getChildPages(parentId, 'cache-first');
}

async function getLastPosition(parentId: string | null) {
  const siblings = await getSiblings(parentId);
  return generateKeyBetween(siblings.at(-1)?.position ?? null, null);
}

/** Caches a page the server just returned under its own query, so opening it doesn't wait for the network. */
function cachePage(page: Page) {
  cache.writeQuery({ query: GET_PAGE, variables: { id: page.id }, data: { page } });
  return page;
}

/** Shows `apply` at once, then keeps it if `run` succeeds or takes it back if it fails. */
async function optimistically<Result>(apply: () => void, run: () => Promise<Result>): Promise<Result> {
  const layer = uuidv7();
  cache.recordOptimisticTransaction(apply, layer);
  try {
    const result = await run();
    cache.batch({ update: apply, removeOptimistic: layer });
    return result;
  } catch (error) {
    cache.removeOptimistic(layer);
    throw error;
  }
}

/** Loads lists that are on screen again, for changes the server made to pages we can't see from here. */
function refetchActive(...queryNames: string[]) {
  client.getObservableQueries().forEach((query) => {
    if (query.queryName && queryNames.includes(query.queryName)) query.refetch().catch(() => undefined);
  });
}

const createdIds = new Set<string>();

/** Made in this tab, so the cache has all of it. Loading it again could undo a title that's still being saved. */
export const isCreatedHere = (id: string) => createdIds.has(id);

interface NewPage {
  parentId?: string | null;
  title?: string;
}

/**
 * Adds a page after its last sibling. It's in the cache, ready to open, when this resolves; `saved` settles when the
 * server has it, and takes the page back out if that fails.
 */
export async function createPage({ parentId = null, title = '' }: NewPage = {}) {
  const position = await getLastPosition(parentId);
  const id = uuidv7();
  const page = {
    __typename: 'Page',
    id,
    parentId,
    position,
    title,
    icon: null,
    coverUrl: null,
    isFavorite: false,
    hasChildren: false,
    fullWidth: false,
    trashedAt: null,
    updatedAt: new Date().toISOString(),
    ancestors: readPathTo(parentId).map((ancestor) => ({ __typename: 'PageRef', ...ancestor })),
  };
  createdIds.add(id);
  cachePage(page);
  addToTree(id);

  const send = () => mutate(CREATE_PAGE, { input: { id, parentId, position, title } });
  // The id is ours, so sending it twice can't make two pages.
  const saved = send()
    .catch((error: unknown) => {
      if (!isConnectionError(error)) throw error;
      return send();
    })
    .then(
      () => addToTree(id), // again: the tree may have been loaded from the server in between
      (error: unknown) => {
        createdIds.delete(id);
        removeFromTree(id);
        throw error;
      },
    );
  trackCreate(id, saved);
  return { page: page as Page, saved };
}

/** Shows changes everywhere the page appears (title, breadcrumbs, sidebar) before the server has them. */
export function applyPageChanges(id: string, changes: PageChanges) {
  const { icon, ...rest } = changes;
  const values: Record<string, unknown> = { ...rest };
  if (icon !== undefined) values.icon = icon && { __typename: 'PageIcon', ...icon };

  cache.modify({
    id: cache.identify({ __typename: 'Page', id }),
    fields: Object.fromEntries(Object.entries(values).map(([field, value]) => [field, () => value])),
  });
  if (changes.title !== undefined) {
    const { title } = changes;
    cache.modify({ id: cache.identify({ __typename: 'PageRef', id }), fields: { title: () => title } });
  }
  if (changes.isFavorite) addToFavorites(id);
}

/** Saves changes that show at once, and puts `previous` back if the server refuses them. */
export async function changePage(id: string, changes: PageChanges, previous: PageChanges) {
  applyPageChanges(id, changes);
  try {
    await updatePage(id, changes);
  } catch (error) {
    applyPageChanges(id, previous);
    throw error;
  }
}

/** `keepalive` lets a save outlive the tab it was made in. */
export async function updatePage(id: string, input: PageChanges) {
  await mutate(UPDATE_PAGE, { id, input }, { keepalive: true });
}

/** `null` removes the cover. */
export async function setPageCover(id: string, coverAssetId: string | null) {
  await mutate(UPDATE_PAGE_COVER, { id, coverAssetId });
}

/** Moves a page to `position` among another page's children, or among the root pages with `null`. Shows at once. */
export async function movePageTo(page: Pick<Page, 'id' | 'parentId'>, parentId: string | null, position: string) {
  const { movePage: moved } = await optimistically(
    () => moveInTree(page, parentId, position),
    () => mutate<{ movePage: Page }>(MOVE_PAGE, { id: page.id, parentId, position }),
  );
  // The server spreads out positions that got too long, which changes the siblings too.
  if (moved.position !== position) refetchActive('childPages');
  // An open page under the moved one has a new breadcrumb.
  client.getObservableQueries().forEach((query) => {
    const openId = query.queryName === 'page' ? (query.variables?.id as string) : page.id;
    if (openId !== page.id && isInSubtree(openId, page.id)) query.refetch().catch(() => undefined);
  });
}

/** Moves a page to the end of another page's children, or of the root pages with `null`. */
export async function movePage(page: Pick<Page, 'id' | 'parentId'>, parentId: string | null) {
  await movePageTo(page, parentId, await getLastPosition(parentId));
}

export async function duplicatePage(id: string): Promise<Page> {
  const { duplicatePage: copy } = await mutate<{ duplicatePage: Page }>(DUPLICATE_PAGE, { id });
  cachePage(copy);
  addToTree(copy.id);
  return copy;
}

export async function markPageOpened(id: string) {
  await mutate(MARK_PAGE_OPENED, { id });
}

export async function trashPage({ id, parentId }: Pick<Page, 'id' | 'parentId'>) {
  await mutate(TRASH_PAGE, { id });
  updateHasChildren(parentId);
  refetchActive('favoritePages'); // pages under it went along
}

/** Returns the page: its `parentId` is null if the old parent is gone. */
export async function restorePage(id: string): Promise<Page> {
  const { restorePage: page } = await mutate<{ restorePage: Page }>(RESTORE_PAGE, { id });
  addToTree(page.id);
  refetchActive('favoritePages', 'childPages');
  return page;
}

export async function deletePageForever(id: string) {
  await mutate(DELETE_PAGE_FOREVER, { id });
  clearAssetUrls(); // the server deletes the page's images too
  removeFromTrash(id);
}

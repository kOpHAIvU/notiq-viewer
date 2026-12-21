import { ApolloError, type DocumentNode, type OperationVariables } from '@apollo/client';
import { generateKeyBetween } from 'fractional-indexing';

import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import {
  CREATE_PAGE,
  DELETE_PAGE_FOREVER,
  DUPLICATE_PAGE,
  MARK_PAGE_OPENED,
  MOVE_PAGE,
  RESTORE_PAGE,
  TRASH_PAGE,
  UPDATE_PAGE,
  UPDATE_PAGE_COVER,
} from '~/graphql/mutations/page';
import { GET_CHILD_PAGES, GET_PAGE } from '~/graphql/queries/page';
import type { Page, PageChanges } from '~/interfaces/page.interface';
import { cache, client } from '~/services/apollo/client';
import { getErrorCode } from '~/utils/graphqlError';

type ChildPage = Pick<Page, 'id' | 'position'>;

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

/** Children in order, trashed ones excluded. `null` = the root pages. */
export async function getChildPages(parentId: string | null): Promise<ChildPage[]> {
  const { data } = await client.query<{ pages: ChildPage[] }>({
    query: GET_CHILD_PAGES,
    variables: { parentId },
    errorPolicy: ERROR_POLICY,
    fetchPolicy: 'network-only',
  });
  return data.pages;
}

async function getLastPosition(parentId: string | null) {
  const siblings = await getChildPages(parentId);
  return generateKeyBetween(siblings.at(-1)?.position ?? null, null);
}

/** Caches a page the server just returned under its own query, so opening it doesn't wait for the network. */
function cachePage(page: Page) {
  cache.writeQuery({ query: GET_PAGE, variables: { id: page.id }, data: { page } });
  return page;
}

/** Creates an untitled page after the last root page. */
export async function createPage(): Promise<Page> {
  const position = await getLastPosition(null);
  const { createPage: page } = await mutate<{ createPage: Page }>(CREATE_PAGE, { input: { parentId: null, position } });
  return cachePage(page);
}

/** Shows changes everywhere the page appears (title, breadcrumbs) before the server has them. */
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
}

/** `keepalive` lets a save outlive the tab it was made in. */
export async function updatePage(id: string, input: PageChanges) {
  await mutate(UPDATE_PAGE, { id, input }, { keepalive: true });
}

/** `null` removes the cover. */
export async function setPageCover(id: string, coverAssetId: string | null) {
  await mutate(UPDATE_PAGE_COVER, { id, coverAssetId });
}

/** Moves a page to the end of another page's children, or of the root pages with `null`. */
export async function movePage(id: string, parentId: string | null) {
  const position = await getLastPosition(parentId);
  await mutate(MOVE_PAGE, { id, parentId, position });
}

export async function duplicatePage(id: string): Promise<Page> {
  const { duplicatePage: copy } = await mutate<{ duplicatePage: Page }>(DUPLICATE_PAGE, { id });
  return cachePage(copy);
}

export async function markPageOpened(id: string) {
  await mutate(MARK_PAGE_OPENED, { id });
}

export async function trashPage(id: string) {
  await mutate(TRASH_PAGE, { id });
}

export async function restorePage(id: string) {
  await mutate(RESTORE_PAGE, { id });
}

export async function deletePageForever(id: string) {
  await mutate(DELETE_PAGE_FOREVER, { id });
}

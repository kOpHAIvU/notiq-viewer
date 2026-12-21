import { ApolloClient, type FieldFunctionOptions, from, HttpLink, InMemoryCache, type Reference } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

import { GRAPHQL_API } from '~/constants/urls';
import { getAuthorizedToken } from '~/utils/session';

import { waitForCreates } from './pendingCreates';

const httpLink = new HttpLink({
  uri: GRAPHQL_API,
  credentials: 'include',
});

const authLink = setContext((_, context) => {
  const token = getAuthorizedToken();

  const headers = context.headers as Record<string, string>;

  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };
});

const createFirstLink = setContext(async ({ variables }) => {
  await waitForCreates(variables);
  return {};
});

const link = from([createFirstLink, authLink, httpLink]);

type PageList = readonly Reference[];
type ReadField = FieldFunctionOptions['readField'];

/**
 * A list of pages that drops the ones that no longer belong as soon as their own cached fields change. That way
 * trashing, moving or unstarring a page updates every list it's in.
 */
const pageList = (belongs: (page: Reference, readField: ReadField) => boolean, keyArgs: string[] = []) => ({
  keyArgs, // with a `read` of its own, a field forgets its arguments unless told which ones matter
  merge: false,
  read: (pages: PageList | undefined, { readField }: FieldFunctionOptions) =>
    pages?.filter((page) => belongs(page, readField)),
});

const notTrashed = (page: Reference, readField: ReadField) => !readField('trashedAt', page);

export const cache = new InMemoryCache({
  typePolicies: {
    Page: { fields: { ancestors: { merge: false } } },
    Query: {
      fields: {
        pages: {
          keyArgs: ['parentId'],
          merge: false,
          read: (pages: PageList | undefined, { args, readField }: FieldFunctionOptions) => {
            const parentId = (args?.parentId as string | null | undefined) ?? null;
            const position = (page: Reference) => readField<string>('position', page) ?? '';
            return pages
              ?.filter((page) => notTrashed(page, readField) && (readField('parentId', page) ?? null) === parentId)
              .sort((a, b) => {
                // Not localeCompare: positions are ordered by character code.
                if (position(a) === position(b)) return 0;
                return position(a) < position(b) ? -1 : 1;
              });
          },
        },
        favorites: pageList(
          (page, readField) => notTrashed(page, readField) && readField('isFavorite', page) !== false,
        ),
        recentPages: pageList(notTrashed),
        searchPages: pageList(notTrashed, ['query']),
        trashedPages: pageList((page, readField) => readField('trashedAt', page) !== null),
      },
    },
  },
});

export const client = new ApolloClient({
  link,
  cache,
  defaultOptions: {
    query: { errorPolicy: 'all' },
    mutate: { errorPolicy: 'all' },
  },
});

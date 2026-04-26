import {
  ApolloClient,
  from,
  HttpLink,
  InMemoryCache,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';

import { GRAPHQL_API } from '~/constants/urls';
import { getAuthorizedToken } from '~/utils/session';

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

const errorLink = onError(({ networkError }) => {
  if ((networkError as { statusCode?: number })?.statusCode === 401) {
    console.warn('Unauthorized - maybe token expired');
  }
});

const link = from([errorLink, authLink, httpLink]);

export const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        user: {
          keyArgs: ['id'],
          merge: (_: unknown, incoming: unknown) => incoming,
        },

        recentDocuments: {
          keyArgs: ['page', 'limit', 'isDesc'],
          merge(existing: { items: unknown[]; totalRecords: number; totalPages: number } | null, incoming: unknown) {
            const safeExisting = existing ?? {
              items: [],
              totalRecords: 0,
              totalPages: 0,
            };

            const data = incoming as {
              items?: unknown[];
              append?: boolean;
            };

            return {
              ...(incoming as Record<string, unknown>),
              items: data.append
                ? [...(safeExisting.items ?? []), ...(data.items ?? [])]
                : data.items ?? [],
            };
          },
        },

        availableUpgrades: {
          keyArgs: false,
          merge: (_: unknown, incoming: unknown) => incoming,
        },

        currentPlan: {
          keyArgs: false,
          merge: (_: unknown, incoming: unknown) => incoming,
        },

        usageQuota: {
          keyArgs: false,
          merge: (_: unknown, incoming: unknown) => incoming,
        },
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

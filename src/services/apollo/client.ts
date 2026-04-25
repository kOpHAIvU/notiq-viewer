/* eslint-disable @typescript-eslint/default-param-last */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { ApolloClient, from, HttpLink, InMemoryCache } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

import { AUTHORIZATION_HEADER } from '~/constants/authConstant';
import { GRAPHQL_API } from '~/constants/urls';
import { getAuthorizedToken } from '~/utils/session';

const httpLink = new HttpLink({
  uri: GRAPHQL_API,
  credentials: 'include',
});

const authLink = setContext((_, { headers }) => {
  const token = getAuthorizedToken();
  return {
    headers: {
      ...(headers as Record<string, string>),
      ...(token ? { [AUTHORIZATION_HEADER]: `Bearer ${token}` } : {}),
    },
  };
});

const link = from([authLink, httpLink]);

export const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        user: {
          keyArgs: ['id'],
          merge: (_, incoming) => incoming as unknown as Record<string, any>,
        },
        recentDocuments: {
          keyArgs: ['page', 'limit', 'isDesc'],
          merge(existing = { items: [], totalRecords: 0, totalPages: 0 }, incoming) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-return
            return {
              ...incoming,
              items:
                incoming.append ?? false
                  ? [...(existing.items ?? []), ...(incoming.items ?? [])]
                  : incoming.items ?? [],
            };
          },
        },
        availableUpgrades: {
          keyArgs: false,
          merge: (_, incoming) => incoming as unknown as Record<string, any>,
        },
        currentPlan: {
          keyArgs: false,
          merge: (_, incoming) => incoming as unknown as Record<string, any>,
        },
        usageQuota: {
          keyArgs: false,
          merge: (_, incoming) => incoming as unknown as Record<string, any>,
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

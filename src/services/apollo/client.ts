import { ApolloClient, from, HttpLink, InMemoryCache } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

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

const link = from([authLink, httpLink]);

export const cache = new InMemoryCache();

export const client = new ApolloClient({
  link,
  cache,
  defaultOptions: {
    query: { errorPolicy: 'all' },
    mutate: { errorPolicy: 'all' },
  },
});

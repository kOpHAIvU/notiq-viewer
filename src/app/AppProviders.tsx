import { ApolloProvider } from '@apollo/client';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useMemo } from 'react';
import { I18nextProvider } from 'react-i18next';

import { client } from '~/apollo';
import i18n from '~/localization';
import { theme } from '~/theme';

import { ErrorBoundary } from './ErrorBoundary';

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
    []
  );

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={client}>
          <MantineProvider theme={theme} defaultColorScheme="auto">
            <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
          </MantineProvider>
        </ApolloProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

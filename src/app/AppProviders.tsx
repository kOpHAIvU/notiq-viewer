import { ApolloProvider } from '@apollo/client';
import { MantineProvider } from '@mantine/core';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';

import { client } from '~/apollo';
import i18n from '~/localization';
import { store } from '~/reduxStore/store';
import { theme } from '~/theme';

import { ErrorBoundary } from './ErrorBoundary';

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <ApolloProvider client={client}>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          <I18nextProvider i18n={i18n}>
            <Provider store={store}>{children}</Provider>
          </I18nextProvider>
        </MantineProvider>
      </ApolloProvider>
    </ErrorBoundary>
  );
}

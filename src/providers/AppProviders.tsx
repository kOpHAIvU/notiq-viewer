'use client';

import { ApolloProvider } from '@apollo/client';
import { Spinner } from '@vulh/dsys';
import { type ReactNode, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';

import i18n, { initI18n } from '~/localization';
import { makeStore } from '~/reduxStore/store';
import { client } from '~/services/apollo/client';

import { ErrorBoundary } from './ErrorBoundary';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Client-side app shell: Apollo, Redux, translations. Pages render once the translations are loaded, so no raw i18n
 * keys flash on screen. That also means every page renders only in the browser, never on the server.
 */
export function AppProviders({ children }: AppProvidersProps) {
  const [store] = useState(makeStore);
  const [i18nReady, setI18nReady] = useState(false);

  useEffect(() => {
    void initI18n().finally(() => setI18nReady(true));
  }, []);

  return (
    <ErrorBoundary>
      <ApolloProvider client={client}>
        <I18nextProvider i18n={i18n}>
          <Provider store={store}>
            {i18nReady ? (
              children
            ) : (
              <div className="flex min-h-svh items-center justify-center">
                <Spinner label="" size="xl" className="text-muted-foreground" />
              </div>
            )}
          </Provider>
        </I18nextProvider>
      </ApolloProvider>
    </ErrorBoundary>
  );
}

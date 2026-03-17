import { ApolloProvider } from '@apollo/client';
import { MantineProvider } from '@mantine/core';
import React, { useEffect, useMemo } from 'react';
import { I18nextProvider } from 'react-i18next';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { client } from './apollo';
import { LANGUAGES } from './constants/language';
import DashBoardLayout from './layout/DashBoardLayout';
import NotFoundLayout from './layout/NotFoundLayout';
import i18n from './localization';
import { privateRoutes, publicRoutes } from './routes';
import { theme } from './theme';
import { getLanguage, getLanguageFromUrl, getPathnameWithoutLanguage } from './utils/getLanguage';

interface LayoutProps {
  children: React.ReactNode;
}

interface RouteType {
  path: string;
  Component: React.ComponentType;
  layout?: React.ComponentType<LayoutProps>;
}

function App() {
  const language = getLanguage();
  const languageFromUrl = getLanguageFromUrl();
  const basename = useMemo(() => (language !== LANGUAGES.EN ? `/${language}` : ''), [language]);

  useEffect(() => {
    if (language !== languageFromUrl) {
      if (language !== LANGUAGES.EN) {
        const pathWithoutLang = languageFromUrl ? getPathnameWithoutLanguage() : window.location.pathname;
        // eslint-disable-next-line sonarjs/no-nested-template-literals
        const newPath = `/${language}${pathWithoutLang.startsWith('/') ? pathWithoutLang : `/${pathWithoutLang}`}`;
        window.location.replace(`${window.location.origin}${newPath}${window.location.search}${window.location.hash}`);
      } else if (languageFromUrl) {
        const pathWithoutLang = getPathnameWithoutLanguage();
        window.location.replace(
          `${window.location.origin}${pathWithoutLang || '/'}${window.location.search}${window.location.hash}`
        );
      }
    }
  }, [language, languageFromUrl]);

  const renderRoute = (route: RouteType) => {
    const Page = route.Component;
    const Layout = route.layout || DashBoardLayout;

    return (
      <Route
        key={route.path}
        path={route.path}
        element={
          <Layout>
            <Page />
          </Layout>
        }
      />
    );
  };

  return (
    <ApolloProvider client={client}>
      <MantineProvider theme={theme}>
        <I18nextProvider i18n={i18n}>
          <Router basename={basename}>
            <Routes>
              {publicRoutes.map(renderRoute)}
              {privateRoutes.map(renderRoute)}
              <Route path="*" element={<NotFoundLayout />} />
            </Routes>
          </Router>
        </I18nextProvider>
      </MantineProvider>
    </ApolloProvider>
  );
}

export default App;

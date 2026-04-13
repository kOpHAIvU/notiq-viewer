import React, { useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AppProviders } from './app/AppProviders';
import { LANGUAGES } from './constants/language';
import DashBoardLayout from './layout/DashBoardLayout';
import NotFoundLayout from './layout/NotFoundLayout';
import { privateRoutes, publicRoutes } from './routes';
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
    <AppProviders>
      <Router basename={basename}>
        <Routes>
          {publicRoutes.map(renderRoute)}
          {privateRoutes.map(renderRoute)}
          <Route path="*" element={<NotFoundLayout />} />
        </Routes>
      </Router>
    </AppProviders>
  );
}

export default App;

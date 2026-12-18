import { useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AppProviders } from './app/AppProviders';
import { LANGUAGES } from './constants/language';
import NotFoundLayout from './layout/NotFoundLayout';
import { AppRoute, routes } from './routes';
import { getLanguage, getLanguageFromUrl, getPathnameWithoutLanguage } from './utils/getLanguage';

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
          `${window.location.origin}${pathWithoutLang || '/'}${window.location.search}${window.location.hash}`,
        );
      }
    }
  }, [language, languageFromUrl]);

  const renderRoute = (route: AppRoute) => {
    const Page = route.Component;
    const Layout = route.layout;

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
          {routes.map(renderRoute)}
          <Route path="*" element={<NotFoundLayout />} />
        </Routes>
      </Router>
    </AppProviders>
  );
}

export default App;

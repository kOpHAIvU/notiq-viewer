import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { theme } from './theme';
import { privateRoutes, publicRoutes } from './routes';
import NotFoundLayout from './layout/NotFoundLayout';
import DashBoardLayout from './layout/DashBoardLayout';


interface LayoutProps {
  children: React.ReactNode;
}

interface RouteType {
  path: string;
  Component: React.ComponentType;
  layout?: React.ComponentType<LayoutProps>;
}

function App() {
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
    <MantineProvider theme={theme}>
      <Router>
        <Routes>
          {publicRoutes.map(renderRoute)}
          {privateRoutes.map(renderRoute)}
          <Route path="*" element={<NotFoundLayout />} />
        </Routes>
      </Router>
    </MantineProvider>
  );
}

export default App;

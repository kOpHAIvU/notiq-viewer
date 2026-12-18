import { configureStore } from '@reduxjs/toolkit';
import { MantineProvider } from '@mantine/core';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import userReducer from '~/features/user/userSlice';
import type { Profile } from '~/interfaces/user.interface';

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Path the page is mounted at and the router starts on. */
  path?: string;
  /** Signed-in user to preload into the store. */
  user?: Profile | null;
  /** Extra paths to mount a marker at, so tests can assert navigation (`screen.getByText('route:/auth/signin')`). */
  routes?: string[];
}

export const createTestStore = (user: Profile | null = null) =>
  configureStore({ reducer: { user: userReducer }, preloadedState: { user: { info: user } } });

export const renderWithProviders = (
  ui: ReactElement,
  { path = '/', user = null, routes = [], ...options }: ProviderOptions = {},
) => {
  const store = createTestStore(user);
  const result = render(
    <Provider store={store}>
      <MantineProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={path} element={ui} />
            {routes
              .filter((route) => route !== path)
              .map((route) => (
                <Route key={route} path={route} element={<div>{`route:${route}`}</div>} />
              ))}
          </Routes>
        </MemoryRouter>
      </MantineProvider>
    </Provider>,
    options,
  );
  return { store, ...result };
};

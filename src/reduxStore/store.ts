import { configureStore } from '@reduxjs/toolkit';

import type { Profile } from '~/interfaces/user.interface';

import userReducer from '../features/user/userSlice';

/** One store per app mount (AppProviders) or test, never a module-level singleton shared between renders. */
export const makeStore = (user: Profile | null = null) =>
  configureStore({
    reducer: { user: userReducer },
    preloadedState: { user: { info: user } },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

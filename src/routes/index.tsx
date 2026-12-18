import { ComponentType, ReactNode } from 'react';

import { ROUTERS } from '~/constants/routers';

import AuthLayout from '../layout/AuthLayout';
import HomeLayout from '../layout/HomeLayout';
import Home from '../pages/Home';
import { SignIn } from '../pages/SignIn';
import { SignUp } from '../pages/SignUp';

export interface AppRoute {
  path: string;
  Component: ComponentType;
  layout: ComponentType<{ children: ReactNode }>;
}

export const routes: AppRoute[] = [
  { path: ROUTERS.HOME, Component: Home, layout: HomeLayout },
  { path: ROUTERS.SIGN_IN, Component: SignIn, layout: AuthLayout },
  { path: ROUTERS.SIGN_UP, Component: SignUp, layout: AuthLayout },
];

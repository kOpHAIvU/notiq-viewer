import { ComponentType, ReactNode } from 'react';

import AuthLayout from '../layout/AuthLayout';
import DashBoardLayout from '../layout/DashBoardLayout';
import EmptyLayout from '../layout/EmptyLayout';
import Active from '../pages/Active';
import DashBoard from '../pages/DashBoard';
import PdfViewer from '../pages/PdfViewer';
import BillingSettings from '../pages/Settings/BillingSettings';
import ProfileSettings from '../pages/Settings/ProfileSettings';
import { SignIn } from '../pages/SignIn';
import { SignUp } from '../pages/SignUp';

type LayoutType = ComponentType<{ children: ReactNode }>;
interface RouteType {
  path: string;
  Component: React.ComponentType;
  layout: LayoutType;
}

const publicRoutes: RouteType[] = [
  { path: '/', Component: DashBoard, layout: DashBoardLayout },
  { path: '/recent', Component: DashBoard, layout: DashBoardLayout },
  { path: '/docs/:id', Component: PdfViewer, layout: DashBoardLayout },
  { path: '/auth/signin', Component: SignIn, layout: AuthLayout },
  { path: '/auth/signup', Component: SignUp, layout: AuthLayout },
  { path: '/auth/activate', Component: Active, layout: EmptyLayout },
  { path: '/file/:id', Component: PdfViewer, layout: DashBoardLayout },
  { path: '/settings/profile', Component: ProfileSettings, layout: DashBoardLayout },
  { path: '/settings/billing', Component: BillingSettings, layout: DashBoardLayout },
];

const privateRoutes: RouteType[] = [];

export { publicRoutes, privateRoutes };

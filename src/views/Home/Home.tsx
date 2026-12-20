'use client';

import { GuestDashboard } from '~/components/GuestDashboard';
import { getAuthorizedToken } from '~/utils/session';

import { WorkspaceHome } from './WorkspaceHome';

export default function Home() {
  return getAuthorizedToken() ? <WorkspaceHome /> : <GuestDashboard />;
}

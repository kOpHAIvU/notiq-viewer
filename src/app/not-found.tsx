import type { Metadata } from 'next';

import NotFoundLayout from '~/layout/NotFoundLayout';

export const metadata: Metadata = { title: 'Notiq' };

export default function NotFound() {
  return <NotFoundLayout />;
}

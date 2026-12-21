import type { Metadata } from 'next';

import Home from '~/views/Home';

export const metadata: Metadata = { title: 'Notiq' };

export default function HomePage() {
  return <Home />;
}

import type { ReactNode } from 'react';

import HomeLayout from '~/layout/HomeLayout';

export default function Layout({ children }: { children: ReactNode }) {
  return <HomeLayout>{children}</HomeLayout>;
}

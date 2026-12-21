import type { ReactNode } from 'react';

import Header from '~/components/Header';

interface HomeLayoutProps {
  children: ReactNode;
}

/** Header + page, for visitors who are not signed in. */
export default function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}

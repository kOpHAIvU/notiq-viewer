'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

import { ROUTERS } from '~/constants/routers';
import { getAuthorizedToken } from '~/utils/session';

interface AuthLayoutProps {
  children: ReactNode;
}

/** Frame of the sign-in and sign-up pages. Someone already signed in goes straight home. */
export default function AuthLayout({ children }: AuthLayoutProps) {
  const router = useRouter();

  useEffect(() => {
    if (getAuthorizedToken()) router.replace(ROUTERS.HOME);
  }, [router]);

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <main className="w-full max-w-md">{children}</main>
    </div>
  );
}

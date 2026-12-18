'use client';

import { Spinner } from '@vulh/dsys';
import { type ReactNode, useEffect, useState } from 'react';

import Header from '~/components/Header';
import { setUser } from '~/features/user/userSlice';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useAppDispatch } from '~/reduxStore/hooks';
import { getCurrentUser } from '~/services/graphServices';
import { getAuthorizedToken } from '~/utils/session';

interface HomeLayoutProps {
  children: ReactNode;
}

/** Header + page. With a token cookie, loads the signed-in user before showing the page. */
export default function HomeLayout({ children }: HomeLayoutProps) {
  const currentUser = useGetCurrentUser();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(() => !currentUser?.id && Boolean(getAuthorizedToken()));

  useEffect(() => {
    if (!loading) return undefined;

    let cancelled = false;
    getCurrentUser()
      .then((user) => {
        if (!cancelled && user) dispatch(setUser(user));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, loading]);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner label="" size="xl" className="text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}

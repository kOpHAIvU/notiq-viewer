'use client';

import { SidebarInset, SidebarProvider } from '@vulh/dsys';
import Cookies from 'js-cookie';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';

import { ROUTERS } from '~/constants/routers';
import { setUser } from '~/features/user/userSlice';
import { useCreatePage } from '~/hooks/useCreatePage';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useShortcut } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';
import HomeLayout from '~/layout/HomeLayout';
import { useAppDispatch } from '~/reduxStore/hooks';
import { clearAuth, getCurrentUser } from '~/services/graphServices';
import { getSignInPath } from '~/utils/nextPath';
import { getAuthorizedToken } from '~/utils/session';

import { AppSidebar } from './AppSidebar';

const SIDEBAR_COOKIE = 'sidebar_state';
const SIDEBAR_COOKIE_DAYS = 365;
const PAGE_ELEMENT_ID = 'page';

interface WorkspaceLayoutProps {
  children: ReactNode;
}

/** Docked from 1024 px, where open/closed is remembered; below that it starts closed on every visit. */
function useSidebarOpen() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [dockedOpen, setDockedOpen] = useState(() => Cookies.get(SIDEBAR_COOKIE) !== 'false');
  const [tabletOpen, setTabletOpen] = useState(false);

  const setOpen = (open: boolean) => {
    if (!isDesktop) {
      setTabletOpen(open);
      return;
    }
    setDockedOpen(open);
    Cookies.set(SIDEBAR_COOKIE, String(open), { expires: SIDEBAR_COOKIE_DAYS });
  };

  return [isDesktop ? dockedOpen : tabletOpen, setOpen] as const;
}

/** Sidebar + page. Stays mounted while the user moves between `/` and `/p/*`. */
function WorkspaceShell({ children }: WorkspaceLayoutProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useSidebarOpen();
  const { create, creating } = useCreatePage();

  useShortcut({ code: 'KeyN', alt: true }, () => {
    void create();
  });

  return (
    // dsys's default shortcut, Cmd/Ctrl+B, is Bold in the editor.
    <SidebarProvider keyboardShortcut="\" open={open} onOpenChange={setOpen}>
      <a
        href={`#${PAGE_ELEMENT_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-overlay focus:ring-[3px] focus:ring-ring/50 focus:outline-none"
      >
        {t('workspace.skipToContent')}
      </a>
      <AppSidebar
        onCreatePage={() => {
          void create();
        }}
        creating={creating}
      />
      <SidebarInset id={PAGE_ELEMENT_ID} tabIndex={-1} className="min-w-0 outline-none">
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

/**
 * Frame of `/` and `/p/*`. Signed out, `/` is the guest page and everything else goes to sign-in, then back.
 * The shell shows at once; the signed-in user's name fills in when it arrives.
 */
export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const userId = useGetCurrentUser()?.id;
  const [signedIn, setSignedIn] = useState(() => Boolean(getAuthorizedToken()));
  const shouldLoadUser = signedIn && !userId;
  const isGuestHome = !signedIn && pathname === ROUTERS.HOME;

  useEffect(() => {
    if (!shouldLoadUser) return undefined;

    let cancelled = false;
    getCurrentUser()
      .then((user) => {
        if (cancelled || !getAuthorizedToken()) return;
        if (user) {
          dispatch(setUser(user));
          return;
        }
        // The server answered but doesn't know this token (expired): it's no use keeping it.
        clearAuth();
        setSignedIn(false);
      })
      // Server unreachable: stay signed in, the page area shows the error with Retry.
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [dispatch, shouldLoadUser]);

  useEffect(() => {
    if (signedIn || isGuestHome) return;
    router.replace(getSignInPath(`${pathname}${window.location.search}${window.location.hash}`));
  }, [isGuestHome, pathname, router, signedIn]);

  if (isGuestHome) return <HomeLayout>{children}</HomeLayout>;
  if (!signedIn) return null;
  return <WorkspaceShell>{children}</WorkspaceShell>;
}

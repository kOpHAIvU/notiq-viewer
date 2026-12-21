import { cn, SidebarTrigger, useSidebar } from '@vulh/dsys';
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

const subscribeToScroll = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
};

function SidebarToggle() {
  const { t } = useTranslation();
  const { open, isMobile, openMobile } = useSidebar();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenMobile = useRef(false);

  // The mobile sheet has no trigger of its own, so closing it would leave focus nowhere.
  useEffect(() => {
    if (wasOpenMobile.current && !openMobile) triggerRef.current?.focus();
    wasOpenMobile.current = openMobile;
  }, [openMobile]);

  return (
    <SidebarTrigger
      ref={triggerRef}
      label={t('page.header.toggleSidebar')}
      size={isMobile ? 'icon-lg' : 'icon-sm'}
      className={cn('max-md:min-h-11', open && 'lg:hidden')}
    />
  );
}

/** Sticky bar at the top of every workspace screen: the sidebar toggle, then whatever the screen puts in it. */
export function WorkspaceHeader({ children }: { children?: ReactNode }) {
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 0,
    () => false,
  );

  return (
    <header
      className={cn(
        'sticky top-0 z-10 flex h-11 shrink-0 items-center gap-1 border-b bg-background px-3 md:gap-2',
        !scrolled && 'border-transparent',
      )}
    >
      <SidebarToggle />
      {children}
    </header>
  );
}

import { createContext, use } from 'react';

import type { PageActions } from '~/hooks/usePageActions';
import type { PageRow } from '~/interfaces/page.interface';

interface SidebarPagesValue {
  /** The open page. */
  activeId?: string;
  actions: PageActions;
  onAddChild: (parentId: string) => void;
  /** Opens "Move to…". */
  onMove: (page: PageRow) => void;
  /** On a phone, rows only get a drag handle after "Reorder" is chosen. */
  reordering: boolean;
  onReorderingChange: (reordering: boolean) => void;
}

/** What every page row in the sidebar can do. */
export const SidebarPagesContext = createContext<SidebarPagesValue | null>(null);

export function useSidebarPages() {
  const value = use(SidebarPagesContext);
  if (!value) throw new Error('useSidebarPages must be used within SidebarPagesContext');
  return value;
}

import { createContext, use } from 'react';

import type { PageRow } from '~/interfaces/page.interface';

import type { PageDrag } from './usePageDrag';

interface TreeValue {
  drag: PageDrag;
  expanded: ReadonlySet<string>;
  /** The one row Tab reaches; arrow keys go to the others. */
  tabStopId?: string;
  /** Gives focus back to a dropped row, which React may have moved or made again. */
  restoreFocus: (pages: PageRow[]) => void;
}

export const TreeContext = createContext<TreeValue | null>(null);

export function useTree() {
  const value = use(TreeContext);
  if (!value) throw new Error('useTree must be used within PageTree');
  return value;
}

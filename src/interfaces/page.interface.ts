import type { EditorPartialBlock } from '~/components/Editor';

// Mirrors the backend's GraphQL page types (notiq-backend docs/specs/pages-api.md §6).
export interface PageIconValue {
  /** FA: `value` is a Font Awesome icon name. ASSET: `value` is an uploaded image's asset id. */
  type: 'FA' | 'ASSET';
  value: string;
}

export interface PageRef {
  id: string;
  title: string;
}

export interface Page extends PageRef {
  parentId: string | null;
  position: string;
  icon: PageIconValue | null;
  coverUrl: string | null;
  isFavorite: boolean;
  hasChildren: boolean;
  fullWidth: boolean;
  trashedAt: string | null;
  updatedAt: string;
  /** Root first. */
  ancestors: PageRef[];
}

/** The page fields saved as you go. The cover is separate: it's saved by asset id (`setPageCover`). */
export type PageChanges = Partial<Pick<Page, 'title' | 'icon' | 'isFavorite' | 'fullWidth'>>;

/** The page's document. Saving it needs the version it was based on. */
export interface PageBody {
  version: number;
  blocks: EditorPartialBlock[];
}

/** A page as the sidebar's lists have it. */
export type PageRow = Omit<Page, 'coverUrl' | 'fullWidth' | 'ancestors'>;

/** A page as search, Recent and Trash have it. */
export type PageHit = Pick<Page, 'id' | 'title' | 'icon' | 'updatedAt' | 'ancestors'>;

export type TrashedPage = PageRow & Pick<Page, 'ancestors'>;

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

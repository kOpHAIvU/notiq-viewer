const LAST_PAGE_KEY = 'notiq.lastPageId';

// Storage can be unavailable (private mode, blocked cookies); then `/` opens the first page.
export function getLastPageId(): string | null {
  try {
    return localStorage.getItem(LAST_PAGE_KEY);
  } catch {
    return null;
  }
}

export function setLastPageId(id: string) {
  try {
    localStorage.setItem(LAST_PAGE_KEY, id);
  } catch {
    // Not remembered.
  }
}

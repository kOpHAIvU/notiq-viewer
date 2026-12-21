import { useSyncExternalStore } from 'react';

const EXPANDED_KEY = 'notiq.sidebar.expanded';

const listeners = new Set<() => void>();
let expanded: ReadonlySet<string> | undefined;

function load(): ReadonlySet<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(EXPANDED_KEY) ?? '[]');
    return new Set(Array.isArray(ids) ? (ids as string[]) : []);
  } catch {
    return new Set(); // storage blocked or not ours
  }
}

/** Ids of the pages open in the sidebar tree. */
export function getExpandedPages(): ReadonlySet<string> {
  expanded ??= load();
  return expanded;
}

function save(next: ReadonlySet<string>) {
  expanded = next;
  try {
    localStorage.setItem(EXPANDED_KEY, JSON.stringify([...next]));
  } catch {
    // Not remembered.
  }
  listeners.forEach((listener) => listener());
}

export function expandPages(ids: string[]) {
  const current = getExpandedPages();
  if (ids.some((id) => !current.has(id))) save(new Set([...current, ...ids]));
}

export function collapsePage(id: string) {
  save(new Set([...getExpandedPages()].filter((other) => other !== id)));
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useExpandedPages = () => useSyncExternalStore(subscribe, getExpandedPages, getExpandedPages);

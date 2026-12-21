import { del, delMany, get, keys, set } from 'idb-keyval';

import type { EditorPartialBlock } from '~/components/Editor';
import type { PageChanges } from '~/interfaces/page.interface';

/** A page's text that the server hasn't confirmed. */
export interface PageDraft {
  blocks: EditorPartialBlock[];
  /** The server's version it was typed on. */
  baseVersion: number;
  savedAt: number;
}

const PREFIX = 'notiq.';
const draftKey = (pageId: string) => `${PREFIX}draft.${pageId}`;
const changesKey = (pageId: string) => `${PREFIX}changes.${pageId}`;

const waiting = new Map<string, unknown>();
const writing = new Map<string, Promise<void>>();

async function writeAll(key: string) {
  while (waiting.has(key)) {
    const value = waiting.get(key);
    waiting.delete(key);
    // IndexedDB can be full or turned off. Saving to the server still works then.
    await (value === null ? del(key) : set(key, value)).catch(() => undefined);
  }
}

/** Starts at once. While one write runs, only the newest value waits, so fast typing doesn't pile up. */
function write(key: string, value: unknown): Promise<void> {
  waiting.set(key, value);
  let run = writing.get(key);
  if (!run) {
    run = writeAll(key).finally(() => writing.delete(key));
    writing.set(key, run);
  }
  return run;
}

async function read<Value>(key: string): Promise<Value | undefined> {
  await writing.get(key);
  return get<Value>(key).catch(() => undefined);
}

export const readDraft = (pageId: string) => read<PageDraft>(draftKey(pageId));
/** `null` deletes it. */
export const writeDraft = (pageId: string, draft: PageDraft | null) => write(draftKey(pageId), draft);

export const readChanges = (pageId: string) => read<PageChanges>(changesKey(pageId));
/** Title, icon and so on that still have to be sent. `null` deletes them. */
export const writeChanges = (pageId: string, changes: PageChanges | null) => write(changesKey(pageId), changes);

/** Deletes everything kept on this device, so the next user of this browser can't read it. */
export async function clearPageStore() {
  waiting.clear();
  await Promise.all(writing.values());
  try {
    const all = await keys();
    await delMany(all.filter((key) => typeof key === 'string' && key.startsWith(PREFIX)));
  } catch {
    // No IndexedDB, so nothing was kept.
  }
}

import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import { getErrorCode, isConnectionError } from '~/utils/graphqlError';
import { trackUnsaved, untrackUnsaved } from '~/utils/unsavedChanges';

export type SaveStatus = 'saved' | 'saving' | 'offline' | 'error';

const RECONNECT_DELAYS = [2_000, 5_000, 15_000, 30_000];
const SERVER_RETRY_DELAYS = [2_000, 5_000];
const RATE_LIMIT_DELAY = 1_000;
const SHOW_SAVING_AFTER = 300;

/** Thrown by `save` when sending again is no use until the user does something. */
export class SaveBlocked extends Error {}

/** Deleted or trashed somewhere else. */
export const isGone = (error: unknown) => {
  const code = getErrorCode(error);
  return code === PAGE_ERROR_CODE.PAGE_NOT_FOUND || code === PAGE_ERROR_CODE.PAGE_IN_TRASH;
};

/** How long to wait before trying again on our own, or null to leave it to Retry and the next change. */
function getRetryDelay(error: unknown, failures: number): number | null {
  if (error instanceof SaveBlocked) return null;
  if (isConnectionError(error)) return RECONNECT_DELAYS[Math.min(failures, RECONNECT_DELAYS.length - 1)];
  const code = getErrorCode(error);
  if (failures >= SERVER_RETRY_DELAYS.length) return null;
  if (code === PAGE_ERROR_CODE.SAVE_RATE_LIMITED) return RATE_LIMIT_DELAY;
  return code === undefined ? SERVER_RETRY_DELAYS[failures] : null; // with a code, the answer won't change
}

export interface PageSaverOptions<Changes> {
  save: (changes: Changes) => Promise<void>;
  onStatus: (status: SaveStatus) => void;
  /** Combines changes that wait together. */
  merge: (older: Changes, newer: Changes) => Changes;
  /** Called whenever what the server doesn't have changes; null when it has everything. */
  persist?: (unsaved: Changes | null) => void;
  /** After each save. */
  onSaved?: () => void;
  /** The page was deleted or trashed. What was unsaved is dropped here, but not from `persist`. */
  onGone?: (error: unknown) => void;
  /** The longest a change waits while others keep coming. */
  maxWait?: number;
}

/**
 * Saves a page's changes one request at a time. Changes made during a save go out together right after it. Failed
 * changes are kept: they're resent on their own when the server didn't answer or had a problem, or on Retry and with
 * the next change when it refused.
 */
export function createPageSaver<Changes>(options: PageSaverOptions<Changes>) {
  const { save, onStatus, merge, persist, onSaved, onGone, maxWait = Infinity } = options;
  let pending: Changes | null = null;
  let inFlight: Changes | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waitingSince: number | null = null;
  let running: Promise<void> | null = null;
  let failures = 0;
  let round = 0; // goes up when the changes are dropped, so a save that was running then no longer counts
  let stopped = false;

  const getUnsaved = () => {
    if (inFlight === null) return pending;
    return pending === null ? inFlight : merge(inFlight, pending);
  };

  // eslint-disable-next-line @typescript-eslint/no-use-before-define
  const untrack = () => untrackUnsaved(saver);

  const drop = () => {
    round += 1;
    pending = null;
    inFlight = null;
    waitingSince = null;
    failures = 0;
    clearTimeout(timer);
    untrack();
  };

  const handleFailure = (error: unknown) => {
    if (isGone(error)) {
      drop();
      onGone?.(error);
      return;
    }
    pending = getUnsaved();
    inFlight = null;
    const delay = getRetryDelay(error, failures);
    if (isConnectionError(error) && delay !== null) onStatus('offline');
    else onStatus(delay === null ? 'error' : 'saving');
    if (delay === null) {
      failures = 0;
      return;
    }
    failures += 1;
    clearTimeout(timer);
    timer = setTimeout(() => {
      void flush();
    }, delay);
  };

  const sendAll = async () => {
    while (pending !== null) {
      const sentRound = round;
      inFlight = pending;
      pending = null;
      waitingSince = null;
      const showSaving = setTimeout(() => onStatus('saving'), SHOW_SAVING_AFTER); // a fast save shouldn't flicker
      let failure: { error: unknown } | null = null;
      try {
        await save(inFlight);
      } catch (error) {
        failure = { error };
      }
      clearTimeout(showSaving);
      if (sentRound !== round) continue; // dropped meanwhile

      if (failure) {
        handleFailure(failure.error);
        return;
      }
      inFlight = null;
      failures = 0;
      if (pending === null) untrack();
      onStatus('saved');
      persist?.(pending);
      onSaved?.();
    }
  };

  /** Sends whatever is waiting now. Resolves when there's nothing left to send, or when sending failed. */
  function flush(): Promise<void> {
    clearTimeout(timer);
    running ??= sendAll().finally(() => {
      running = null;
    });
    return running;
  }

  const saver = {
    flush,
    /** True while the server doesn't have everything. */
    isDirty: () => pending !== null || inFlight !== null,
    /** Queues changes; sends them after `delay` ms without another change, or at once. */
    schedule(changes: Changes, delay = 0) {
      if (stopped) return;
      pending = pending === null ? changes : merge(pending, changes);
      trackUnsaved(saver);
      persist?.(getUnsaved());
      clearTimeout(timer);
      if (!delay) {
        void flush();
        return;
      }
      waitingSince ??= Date.now();
      timer = setTimeout(
        () => {
          void flush();
        },
        Math.max(0, Math.min(delay, waitingSince + maxWait - Date.now())),
      );
    },
    /** Forgets what's unsaved. A save that's already running no longer counts. */
    reset() {
      drop();
      onStatus('saved');
    },
    stop() {
      stopped = true;
      drop();
    },
  };

  return saver;
}

export type PageSaver<Changes> = ReturnType<typeof createPageSaver<Changes>>;

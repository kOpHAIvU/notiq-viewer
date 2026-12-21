import type { PageChanges } from '~/interfaces/page.interface';
import { isConnectionError } from '~/utils/graphqlError';

export type SaveStatus = 'saved' | 'saving' | 'offline' | 'error';

const RECONNECT_DELAYS = [2_000, 5_000, 15_000, 30_000];
const SHOW_SAVING_AFTER = 300;

interface PageSaverOptions {
  save: (changes: PageChanges) => Promise<void>;
  onStatus: (status: SaveStatus) => void;
}

/**
 * Saves page fields one request at a time, last write wins. Changes made during a save go out together right after it.
 * Failed changes are kept: they're resent on their own when the server didn't answer, or on Retry and with the next
 * change when it refused.
 */
export function createPageSaver({ save, onStatus }: PageSaverOptions) {
  let pending: PageChanges | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | null = null;
  let connectionFailures = 0;

  const sendAll = async () => {
    while (pending) {
      const changes: PageChanges = pending;
      pending = null;
      const showSaving = setTimeout(() => onStatus('saving'), SHOW_SAVING_AFTER); // a fast save shouldn't flicker
      try {
        await save(changes);
        connectionFailures = 0;
        onStatus('saved');
      } catch (error) {
        pending = { ...changes, ...(pending as PageChanges | null) };
        if (!isConnectionError(error)) {
          onStatus('error');
          return;
        }
        onStatus('offline');
        const delay = RECONNECT_DELAYS[Math.min(connectionFailures, RECONNECT_DELAYS.length - 1)];
        connectionFailures += 1;
        clearTimeout(timer);
        timer = setTimeout(() => {
          void flush();
        }, delay);
        return;
      } finally {
        clearTimeout(showSaving);
      }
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

  return {
    flush,
    /** Queues changes; sends them after `delay` ms without another change, or at once. */
    schedule(changes: PageChanges, delay = 0) {
      pending = { ...pending, ...changes };
      clearTimeout(timer);
      if (delay)
        timer = setTimeout(() => {
          void flush();
        }, delay);
      else void flush();
    },
  };
}

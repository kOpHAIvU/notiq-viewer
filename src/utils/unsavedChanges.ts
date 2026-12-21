/** Something that holds changes the server doesn't have yet. */
export interface UnsavedChanges {
  /** Sends them now. Resolves when there's nothing left to send, or when sending failed. */
  flush: () => Promise<void>;
  /** Forgets them, and never sends anything again. */
  stop: () => void;
}

const holders = new Set<UnsavedChanges>();

export const trackUnsaved = (holder: UnsavedChanges) => holders.add(holder);
export const untrackUnsaved = (holder: UnsavedChanges) => holders.delete(holder);

export const hasUnsavedChanges = () => holders.size > 0;

/** Sends what's unsaved on every page, also on pages that were left while offline. */
export async function flushUnsaved() {
  await Promise.all([...holders].map((holder) => holder.flush()));
}

/** For signing out: the next user's session must not send them. */
export function dropUnsaved() {
  [...holders].forEach((holder) => holder.stop());
}

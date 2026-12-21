import type { EditorPartialBlock } from '~/components/Editor';
import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import type { PageBody } from '~/interfaces/page.interface';
import { getPageContent, savePageContent } from '~/services/graphServices';
import { type PageDraft, readDraft, writeDraft } from '~/services/pageStore';
import { getErrorCode, getErrorNumber, isConnectionError } from '~/utils/graphqlError';

import { isSameDocument, withoutBlobUrls } from './documentBlocks';
import { createPageSaver, isGone, SaveBlocked, type SaveStatus } from './pageSaver';

const SAVE_DELAY = 800;
const SAVE_MAX_WAIT = 5_000;
const CHANNEL = 'notiq-pages';

type Blocks = EditorPartialBlock[];

export interface PageDocumentState {
  phase: 'loading' | 'failed' | 'ready';
  /** What a new editor starts with. */
  blocks: Blocks;
  /** Changes when the editor has to start again with other `blocks`. */
  revision: number;
  status: SaveStatus;
  problem: 'conflict' | 'tooLarge' | null;
}

export interface PageDocumentEvents {
  /** The page was deleted or trashed somewhere else. */
  onGone: () => void;
  onRestored: () => void;
  onSanitised: () => void;
  /** The server refused the document with this error code. */
  onRefused: (code: number) => void;
}

interface VersionMessage {
  pageId: string;
  version: number;
}

const REFUSED_CODES: (number | undefined)[] = [
  PAGE_ERROR_CODE.INVALID_DOCUMENT,
  PAGE_ERROR_CODE.DOCUMENT_TOO_DEEP,
  PAGE_ERROR_CODE.DOCUMENT_TOO_LONG,
];

const announce = (message: VersionMessage) => {
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(message);
  channel.close();
};

/**
 * The body of one page: loads it, saves it as it changes, and notices when it changed somewhere else
 * (docs/specs/autosave.md §6). Lives outside React because it goes on saving after its page was left.
 */
export function createPageDocument(pageId: string) {
  let state: PageDocumentState = { phase: 'loading', blocks: [], revision: 0, status: 'saved', problem: null };
  const listeners = new Set<() => void>();
  let events: PageDocumentEvents | null = null;
  /** The server's version that the document is based on. */
  let version = 0;
  /** The newest document we know of. `state.blocks` is only what the editor started with. */
  let latest: Blocks = [];
  /** Sent on top of `version`, without hearing back. The server may have stored one of them. */
  let unanswered: Blocks[] = [];
  let refusedBytes: number | null = null;
  let removedByServer = false;
  let loadRun = 0;

  const set = (changes: Partial<PageDocumentState>) => {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener());
  };

  const saver = createPageSaver<Blocks>({
    merge: (_older, newer) => newer,
    maxWait: SAVE_MAX_WAIT,
    save: send,
    onStatus: (status) => set({ status }),
    persist: (blocks) => {
      void writeDraft(pageId, blocks && { blocks, baseVersion: version, savedAt: Date.now() });
    },
    onSaved: () => {
      announce({ pageId, version });
      if (!removedByServer) return;
      removedByServer = false;
      void refresh(true);
    },
    onGone: (error) => {
      // A trashed page can come back, so its draft stays.
      if (getErrorCode(error) === PAGE_ERROR_CODE.PAGE_NOT_FOUND) void writeDraft(pageId, null);
      events?.onGone();
    },
  });

  function show(body: PageBody) {
    version = body.version;
    latest = body.blocks;
    unanswered = [];
    refusedBytes = null;
    set({ phase: 'ready', blocks: latest, revision: state.revision + 1, problem: null });
  }

  function enterConflict() {
    if (state.problem === 'conflict') return;
    set({ problem: 'conflict' });
    // Again: the tab that saved shares this draft's key and has just deleted it. Not after signing out.
    if (saver.isDirty()) void writeDraft(pageId, { blocks: latest, baseVersion: version, savedAt: Date.now() });
  }

  /** After a conflict one version ahead: true if that version is ours, saved by a request whose answer got lost. */
  async function adoptLostSave() {
    if (unanswered.length === 0) return false;
    const stored = await getPageContent(pageId);
    if (stored.version !== version + 1 || !unanswered.some((blocks) => isSameDocument(blocks, stored.blocks))) {
      return false;
    }
    version = stored.version;
    unanswered = [];
    return true;
  }

  /** Takes note of why a save failed. True if it should be sent again right away, on the version found meanwhile. */
  async function noteFailure(error: unknown, blocks: Blocks, bytes: number) {
    const code = getErrorCode(error);
    if (code === undefined) {
      if (unanswered.at(-1) !== blocks) unanswered.push(blocks);
    } else if (code === PAGE_ERROR_CODE.PAGE_VERSION_CONFLICT) {
      if (getErrorNumber(error, 'currentVersion') === version + 1 && (await adoptLostSave())) return true;
      enterConflict();
    } else if (code === PAGE_ERROR_CODE.PAGE_TOO_LARGE) {
      refusedBytes = bytes;
      set({ problem: 'tooLarge' });
    } else if (REFUSED_CODES.includes(code)) {
      events?.onRefused(code);
    }
    return false;
  }

  async function send(blocks: Blocks): Promise<void> {
    if (state.problem === 'conflict') throw new SaveBlocked();
    const bytes = new TextEncoder().encode(JSON.stringify(blocks)).length;
    if (refusedBytes !== null && bytes >= refusedBytes) throw new SaveBlocked();

    const expectedVersion = version;
    try {
      const saved = await savePageContent(pageId, expectedVersion, { blocks, bytes });
      version = saved.version;
      removedByServer = saved.sanitised;
    } catch (error) {
      if (version !== expectedVersion) throw error; // reloaded meanwhile
      if (!(await noteFailure(error, blocks, bytes))) throw error;
      await send(blocks);
      return;
    }
    unanswered = [];
    refusedBytes = null;
    if (state.problem) set({ problem: null });
  }

  /** Opens what was typed but not saved last time. */
  function openDraft(draft: PageDraft, serverVersion: number) {
    show({ version: draft.baseVersion, blocks: draft.blocks });
    if (draft.baseVersion !== serverVersion) {
      set({ problem: 'conflict', status: 'error' });
      return;
    }
    saver.schedule(draft.blocks);
    events?.onRestored();
  }

  async function load(readOnly: boolean) {
    loadRun += 1;
    const run = loadRun;
    set({ phase: 'loading' });
    const draftLoading = readOnly ? undefined : readDraft(pageId);
    try {
      const body = await getPageContent(pageId);
      const draft = await draftLoading;
      if (run !== loadRun) return;
      if (draft && !isSameDocument(draft.blocks, body.blocks)) {
        openDraft(draft, body.version);
        return;
      }
      if (draft) void writeDraft(pageId, null); // it did arrive, after the tab was closed
      show(body);
    } catch (error) {
      const draft = await draftLoading;
      if (run !== loadRun) return;
      // Offline, go on from the draft. The server checks its version when it's saved.
      if (draft && isConnectionError(error)) {
        openDraft(draft, draft.baseVersion);
        return;
      }
      set({ phase: 'failed' });
      if (isGone(error)) events?.onGone();
    }
  }

  /** Shows the server's document in place of ours, unless there are unsaved changes. */
  async function refresh(evenIfSameVersion = false) {
    loadRun += 1;
    const run = loadRun;
    const body = await getPageContent(pageId).catch(() => null); // the next save finds out about the version
    if (!body || run !== loadRun) return;
    const isNewer = body.version > version;
    if (saver.isDirty()) {
      if (isNewer) enterConflict();
      return;
    }
    if (!isNewer && !evenIfSameVersion) return;
    show(body);
    if (evenIfSameVersion) events?.onSanitised();
  }

  const document = {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    isDirty: saver.isDirty,
    flush: saver.flush,

    /** Starts showing the page. Returns how to stop, which saves what's left. */
    open(readOnly: boolean, handlers: PageDocumentEvents) {
      events = handlers;
      if (saver.isDirty()) set({ phase: 'ready', blocks: latest, revision: state.revision + 1 });
      else void load(readOnly);

      const channel = new BroadcastChannel(CHANNEL);
      channel.onmessage = ({ data }: MessageEvent<VersionMessage>) => {
        if (data.pageId !== pageId || data.version <= version || state.phase !== 'ready') return;
        if (saver.isDirty()) enterConflict();
        else if (!state.problem) void refresh();
      };
      const retryLoad = () => {
        if (state.phase === 'failed') void load(readOnly);
      };
      window.addEventListener('online', retryLoad);

      return () => {
        events = null;
        loadRun += 1; // a load still running no longer counts
        channel.close();
        window.removeEventListener('online', retryLoad);
        void saver.flush();
      };
    },

    /** The editor has a new document. */
    change: (blocks: Blocks) => {
      if (state.phase !== 'ready' || state.problem === 'conflict') return;
      const next = withoutBlobUrls(blocks);
      // A new editor tidies its document and reports that as a change.
      if (!saver.isDirty() && isSameDocument(next, latest)) return;
      latest = next;
      saver.schedule(next, SAVE_DELAY);
    },

    retryLoad: () => load(false),

    /** Ends a conflict: shows the server's document and forgets ours. Rejects, with nothing lost, if loading fails. */
    discard: async () => {
      const body = await getPageContent(pageId);
      loadRun += 1;
      saver.reset();
      void writeDraft(pageId, null);
      show(body);
    },
  };

  return document;
}

export type PageDocument = ReturnType<typeof createPageDocument>;

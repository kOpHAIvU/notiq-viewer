import { client } from '~/services/apollo/client';
import { clearPageStore, type PageDraft, readDraft, writeDraft } from '~/services/pageStore';
import { GraphqlFailure, type GraphqlHandler, mockGraphql } from '~/test/graphql';
import { dropUnsaved, flushUnsaved } from '~/utils/unsavedChanges';

import { createPageDocument } from './pageDocument';

type Blocks = PageDraft['blocks'];

const text = (content: string): Blocks => [{ id: 'b1', type: 'paragraph', content }];

const conflict = (currentVersion: number) => new GraphqlFailure(211, { currentVersion });

/** Lets requests, IndexedDB and channels finish: they run on real time. */
const settle = async () => {
  for (let i = 0; i < 30; i += 1) await new Promise((resolve) => setImmediate(resolve));
};

const wait = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await settle();
};

interface Server {
  version: number;
  blocks: Blocks;
  fail?: () => void;
  save: GraphqlHandler;
}

/** A server that stores the page like the real one. `fail` runs before each save. */
const makeServer = (version = 3, blocks = text('stored')) => {
  const server: Server = {
    version,
    blocks,
    save: (variables) => {
      server.fail?.();
      if (variables.expectedVersion !== server.version) throw conflict(server.version);
      server.version += 1;
      server.blocks = variables.blocks as Blocks;
      return { savePageContent: { version: server.version, updatedAt: '' } };
    },
  };
  const requests = mockGraphql({
    pageContent: () => ({ page: { id: 'p1', content: { version: server.version, blocks: server.blocks } } }),
    savePageContent: (variables) => server.save(variables),
  });
  const saves = () =>
    requests
      .filter(({ name }) => name === 'savePageContent')
      .map(({ variables }) => [variables.expectedVersion, (variables.blocks as { content: string }[])[0]?.content]);
  return { server, saves };
};

const closers: (() => void)[] = [];

const open = async (readOnly = false) => {
  const events = { onGone: vi.fn(), onRestored: vi.fn(), onSanitised: vi.fn(), onRefused: vi.fn() };
  const doc = createPageDocument('p1');
  const close = doc.open(readOnly, events);
  closers.push(close);
  await settle();
  return { doc, close, events };
};

const announceFromOtherTab = async (version: number) => {
  const channel = new BroadcastChannel('notiq-pages');
  channel.postMessage({ pageId: 'p1', version });
  await settle();
  channel.close();
};

describe('page document', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }));
  afterEach(async () => {
    closers.splice(0).forEach((close) => close());
    dropUnsaved();
    await settle();
    vi.useRealTimers();
    vi.restoreAllMocks();
    await clearPageStore();
    await client.clearStore();
  });

  it('saves nothing before the document is there, nor when the editor only tidied it', async () => {
    const { saves } = makeServer();
    const doc = createPageDocument('p1');
    closers.push(doc.open(false, { onGone: vi.fn(), onRestored: vi.fn(), onSanitised: vi.fn(), onRefused: vi.fn() }));
    doc.change([]);
    await settle();
    expect(doc.getState()).toMatchObject({ phase: 'ready', blocks: text('stored') });

    doc.change([...text('stored'), { id: 'end', type: 'paragraph', content: [] }]);
    await wait(10_000);
    expect(saves()).toEqual([]);
  });

  it('waits for a pause of 800 ms, but never longer than 5 s', async () => {
    const { saves } = makeServer();
    const { doc } = await open();

    doc.change(text('a'));
    await wait(799);
    expect(saves()).toEqual([]);
    await wait(1);
    expect(saves()).toEqual([[3, 'a']]);

    for (let i = 0; i < 9; i += 1) {
      doc.change(text(`typing ${i}`));
      await wait(500);
    }
    expect(saves()).toHaveLength(1);
    doc.change(text('typing on'));
    await wait(500);
    expect(saves().slice(1)).toEqual([[4, 'typing on']]);
  });

  it('writes the draft at once, and deletes it when the server has it', async () => {
    makeServer();
    const { doc } = await open();
    doc.change(text('a'));
    await settle();
    expect(await readDraft('p1')).toMatchObject({ baseVersion: 3, blocks: text('a') });
    await wait(800);
    expect(await readDraft('p1')).toBeUndefined();
  });

  it('never keeps or sends a blob: URL', async () => {
    const { server } = makeServer();
    const { doc } = await open();
    const image = (url: string) =>
      [{ id: 'i', type: 'toggleListItem', children: [{ id: 'j', type: 'image', props: { url } }] }] as Blocks;
    doc.change(image('blob:http://localhost/1'));
    await settle();
    expect((await readDraft('p1'))?.blocks).toMatchObject(image(''));
    await wait(800);
    expect(server.blocks).toMatchObject(image(''));
  });

  it('retries offline after 2, 5, 15 and 30 s, then keeps the text saved', async () => {
    const { server, saves } = makeServer();
    const { doc } = await open();
    server.fail = () => {
      throw new TypeError('Failed to fetch');
    };
    doc.change(text('a'));
    await wait(800);
    expect(doc.getState().status).toBe('offline');
    for (const [index, delay] of [2_000, 5_000, 15_000, 30_000, 30_000].entries()) {
      await wait(delay - 1);
      expect(saves()).toHaveLength(index + 1);
      await wait(1);
      expect(saves()).toHaveLength(index + 2);
    }
    server.fail = undefined;
    await flushUnsaved(); // what `online` does
    expect(doc.getState().status).toBe('saved');
    expect(server.blocks).toEqual(text('a'));
  });

  it('stops on a conflict, keeps the draft, and shows the new version after Reload', async () => {
    const { server, saves } = makeServer();
    const { doc } = await open();
    server.version = 4;
    server.blocks = text('theirs');
    doc.change(text('mine'));
    await wait(800);
    expect(doc.getState().problem).toBe('conflict');
    expect((await readDraft('p1'))?.blocks).toEqual(text('mine'));

    doc.change(text('mine too'));
    await flushUnsaved();
    await wait(60_000);
    expect(saves()).toHaveLength(1);
    expect(server.blocks).toEqual(text('theirs'));

    await doc.discard();
    expect(doc.getState()).toMatchObject({ problem: null, status: 'saved', blocks: text('theirs') });
    expect(await readDraft('p1')).toBeUndefined();
    doc.change(text('again'));
    await wait(800);
    expect(saves().at(-1)).toEqual([4, 'again']);
  });

  it('goes on when the "conflict" is its own save, whose answer got lost', async () => {
    const { server, saves } = makeServer();
    const { doc } = await open();
    const { save } = server;
    server.save = (variables) => {
      save(variables);
      server.save = save;
      throw new TypeError('Failed to fetch');
    };
    doc.change(text('a'));
    await wait(800);
    doc.change(text('ab'));
    await wait(800);
    expect(doc.getState()).toMatchObject({ problem: null, status: 'saved' });
    expect(saves()).toEqual([
      [3, 'a'],
      [3, 'ab'],
      [4, 'ab'],
    ]);
  });

  it('pauses when too large until the document shrinks', async () => {
    const { server, saves } = makeServer();
    const { doc } = await open();
    server.fail = () => {
      throw new GraphqlFailure(212, { limitBytes: 10 });
    };
    doc.change(text('long text'));
    await wait(800);
    expect(doc.getState().problem).toBe('tooLarge');
    doc.change(text('longer text'));
    await wait(800);
    expect(saves()).toHaveLength(1);

    server.fail = undefined;
    doc.change(text('short'));
    await wait(800);
    expect(doc.getState()).toMatchObject({ problem: null, status: 'saved' });
  });

  it('sends again a second after "too many saves", and reports a refused document', async () => {
    const { server, saves } = makeServer();
    const { doc, events } = await open();
    server.fail = () => {
      server.fail = undefined;
      throw new GraphqlFailure(213);
    };
    doc.change(text('a'));
    await wait(800);
    await wait(1_000);
    expect(saves()).toHaveLength(2);
    expect(doc.getState().status).toBe('saved');

    server.fail = () => {
      throw new GraphqlFailure(222);
    };
    doc.change(text('deep'));
    await wait(800);
    expect(events.onRefused).toHaveBeenCalledWith(222);
    expect(doc.getState().status).toBe('error');
  });

  it('shows what the server kept when it removed something', async () => {
    const { server } = makeServer();
    const { doc, events } = await open();
    const { save } = server;
    server.save = (variables) => {
      const data = save(variables);
      server.blocks = text('clean');
      return { ...data, extensions: { sanitised: 1 } };
    };
    doc.change(text('dirty'));
    await wait(800);
    expect(doc.getState().blocks).toEqual(text('clean'));
    expect(events.onSanitised).toHaveBeenCalledTimes(1);
  });

  describe('a draft from last time', () => {
    const leaveDraft = (baseVersion: number, content = 'draft') =>
      writeDraft('p1', { blocks: text(content), baseVersion, savedAt: 0 });

    it('is restored and saved on the same version', async () => {
      const { saves } = makeServer();
      await leaveDraft(3);
      const { doc, events } = await open();
      expect(doc.getState().blocks).toEqual(text('draft'));
      expect(events.onRestored).toHaveBeenCalledTimes(1);
      expect(saves()).toEqual([[3, 'draft']]);
    });

    it('is a conflict on an older version', async () => {
      const { saves } = makeServer();
      await leaveDraft(2);
      const { doc } = await open();
      expect(doc.getState()).toMatchObject({ problem: 'conflict', blocks: text('draft') });
      expect(saves()).toEqual([]);
    });

    it('is dropped when the server got it after the tab was closed', async () => {
      makeServer();
      await leaveDraft(2, 'stored');
      const { doc } = await open();
      expect(doc.getState().problem).toBeNull();
      expect(await readDraft('p1')).toBeUndefined();
    });

    it('waits while the page is in Trash', async () => {
      const { saves } = makeServer();
      await leaveDraft(3);
      const { doc } = await open(true);
      expect(doc.getState().blocks).toEqual(text('stored'));
      expect(saves()).toEqual([]);
      expect(await readDraft('p1')).toBeDefined();
    });
  });

  it('loads what another tab saved, or reports a conflict if there is unsaved text', async () => {
    const { server } = makeServer();
    const { doc } = await open();
    server.version = 4;
    server.blocks = text('theirs');
    await announceFromOtherTab(4);
    expect(doc.getState()).toMatchObject({ problem: null, blocks: text('theirs') });

    doc.change(text('mine'));
    await announceFromOtherTab(5);
    expect(doc.getState().problem).toBe('conflict');
    expect((await readDraft('p1'))?.blocks).toEqual(text('mine'));
  });

  it('saves when the page is left, and leaves large documents to the draft', async () => {
    const { server } = makeServer();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { doc, close } = await open();
    const keepalive = () => fetchSpy.mock.lastCall?.[1]?.keepalive;

    doc.change(text('é'.repeat(30_000)));
    await flushUnsaved();
    expect(keepalive()).toBe(false);
    doc.change(text('small'));
    close();
    await settle();
    expect(keepalive()).toBe(true);
    expect(server.blocks).toEqual(text('small'));
  });

  it('keeps nothing on this device after signing out', async () => {
    const { server, saves } = makeServer();
    const { doc } = await open();
    server.fail = () => {
      throw new TypeError('Failed to fetch');
    };
    doc.change(text('secret'));
    await wait(800);
    dropUnsaved();
    await clearPageStore();
    await wait(60_000);
    expect(saves()).toHaveLength(1);
    expect(await readDraft('p1')).toBeUndefined();
  });
});

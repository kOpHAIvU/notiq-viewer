import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from '@vulh/dsys';

import { renderWithProviders } from '~/test/renderWithProviders';

import { MAX_DEPTH } from './blockCommands';
import { BLOCKS } from './blocks';
import Editor, { type EditorProps } from './Editor';
import { isAllowedLink, toLink } from './links';
import type { EditorBlock, EditorPartialBlock, NotiqEditor } from './schema';
import { filterBlocks } from './slashItems';
import en from '../../../public/i18n/translation-en.json';
import vi_ from '../../../public/i18n/translation-vi.json';

const text = (content: string, id = content): EditorPartialBlock => ({ id, type: 'paragraph', content });

const isTextOf = (block: EditorBlock) =>
  Array.isArray(block.content) ? block.content.map((part) => ('text' in part ? part.text : '')).join('') : '';

function renderEditor(props: Partial<EditorProps> = {}) {
  const onChange = vi.fn<NonNullable<EditorProps['onChange']>>();
  renderWithProviders(
    <>
      <Editor pageId="p1" title="Roadmap" readOnly={false} onChange={onChange} {...props} />
      <Toaster />
    </>,
  );
  const body = screen.getByLabelText('Roadmap');
  /** The document, without the empty paragraph BlockNote keeps at the end. */
  const blocks = () =>
    (onChange.mock.lastCall?.[0] ?? []).filter((block, index, all) => index < all.length - 1 || isTextOf(block));
  return { body, blocks, onChange };
}

/** The engine under BlockNote, to type and to place the cursor: jsdom can't do either in a `contenteditable`. */
const getEngine = (body: HTMLElement) => (body as unknown as { editor: NotiqEditor['_tiptapEditor'] }).editor;

const typeText = (body: HTMLElement, value: string) => {
  const { view } = getEngine(body);
  act(() => {
    [...value].forEach((char) => {
      const { from, to } = view.state.selection;
      const insert = () => view.state.tr.insertText(char);
      if (!view.someProp('handleTextInput', (handle) => handle(view, from, to, char, insert))) view.dispatch(insert());
    });
  });
};

const press = (body: HTMLElement, key: string, code: string, init: KeyboardEventInit = {}) =>
  act(() => {
    fireEvent.keyDown(body, { key, code, ...init });
  });

const at = (json: unknown) => (key: string) =>
  String(key.split('.').reduce<unknown>((value, part) => (value as Record<string, unknown>)[part], json));

// Missing in jsdom: BlockNote pastes HTML through a synthetic ClipboardEvent and copies block positions with `toJSON`.
vi.stubGlobal('ClipboardEvent', Event);
Element.prototype.getBoundingClientRect = () => ({ ...new DOMRect(), toJSON: () => new DOMRect() });

describe('slash menu', () => {
  const find = (query: string, json: unknown = en) => filterBlocks(query, at(json)).map(({ key }) => key);

  it('offers every block in both languages', () => {
    expect(find('')).toHaveLength(BLOCKS.length);
    expect(find('', vi_)).toHaveLength(BLOCKS.length);
  });

  it.each([
    ['h1', ['h1']],
    ['tieu de', ['h1', 'h2', 'h3']],
    ['Tiêu đề', ['h1', 'h2', 'h3']],
    ['danh sach so', ['number']],
    ['bang', ['table']],
    ['ảnh', ['image']],
    ['ma', ['code']],
    ['zzz', []],
  ])('finds "%s", with or without accents', (query, keys) => {
    expect(find(query)).toEqual(keys);
    expect(find(query, vi_)).toEqual(keys);
  });

  it('opens on /, points at the first match and turns the block into it', async () => {
    const { body, onChange } = renderEditor();
    act(() => body.focus());
    typeText(body, '/editor.slash.h2'); // untranslated here

    // Hidden until it's placed, which takes a layout.
    const option = await screen.findByRole('option', { selected: true, hidden: true });
    expect(option).toHaveTextContent('editor.slash.h2');
    expect(body).toHaveAttribute('aria-activedescendant', option.id);
    press(body, 'Enter', 'Enter');

    await waitFor(() =>
      expect(onChange.mock.lastCall?.[0][0]).toMatchObject({ type: 'heading', props: { level: 2 }, content: [] }),
    );
    await waitFor(() => expect(screen.queryByRole('listbox', { hidden: true })).not.toBeInTheDocument());
  });
});

describe('Markdown shortcuts', () => {
  it.each([
    ['# ', 'heading'],
    ['- ', 'bulletListItem'],
    ['1. ', 'numberedListItem'],
    ['[] ', 'checkListItem'],
    ['> ', 'toggleListItem'],
    ['" ', 'quote'],
    ['``` ', 'codeBlock'],
    ['---', 'divider'],
  ])('%s makes a %s', async (typed, type) => {
    const { body, onChange } = renderEditor();
    act(() => body.focus());
    typeText(body, typed);
    await waitFor(() => expect(onChange.mock.lastCall?.[0][0].type).toBe(type));
  });
});

describe('block menu', () => {
  const openMenu = async (props: Partial<EditorProps> = {}) => {
    const view = renderEditor({ initialBlocks: [text('One'), text('Two')], ...props });
    act(() => view.body.focus());
    press(view.body, '/', 'Slash', { ctrlKey: true });
    return { ...view, menu: await screen.findByRole('menu') };
  };

  it('deletes and duplicates', async () => {
    const { blocks, menu } = await openMenu();
    await userEvent.click(within(menu).getByRole('menuitem', { name: /editor.block.duplicate/ }));
    await waitFor(() => expect(blocks().map(isTextOf)).toEqual(['One', 'One', 'Two']));
    const [first, copy] = blocks();
    expect(copy.id).not.toBe(first.id);
  });

  it('deletes with Del', async () => {
    const { blocks, menu } = await openMenu();
    fireEvent.keyDown(menu, { key: 'Delete' });
    await waitFor(() => expect(blocks().map(isTextOf)).toEqual(['Two']));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('turns the block into another and keeps its text', async () => {
    const { blocks, menu } = await openMenu();
    within(menu).getByRole('menuitem', { name: 'editor.block.turnInto' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'editor.slash.callout' }));
    await waitFor(() => expect(blocks()[0].type).toBe('callout'));
    expect(isTextOf(blocks()[0])).toBe('One');
  });

  it('copies a link to the block', async () => {
    const user = userEvent.setup();
    const { menu } = await openMenu();
    await user.click(within(menu).getByRole('menuitem', { name: 'editor.block.copyLink' }));
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/p/p1#block-One`);
  });
});

describe('Editor', () => {
  it('keeps ⌘D for the block: the app would duplicate the page', async () => {
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);
    const { body, blocks } = renderEditor({ initialBlocks: [text('One')] });
    act(() => body.focus());
    press(body, 'd', 'KeyD', { ctrlKey: true });
    await waitFor(() => expect(blocks().map(isTextOf)).toEqual(['One', 'One']));
    expect(onWindow).not.toHaveBeenCalled();

    press(body, 'k', 'KeyK', { ctrlKey: true }); // nothing selected: search
    expect(onWindow).toHaveBeenCalledOnce();
    window.removeEventListener('keydown', onWindow);
  });

  it('is read-only for a trashed page', () => {
    const { body } = renderEditor({ readOnly: true, initialBlocks: [text('One')] });
    expect(body).toHaveAttribute('contenteditable', 'false');
    expect(body).toHaveAttribute('role', 'document');
    press(body, '/', 'Slash', { ctrlKey: true });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('refuses files that are not images', async () => {
    const { body, onChange } = renderEditor();
    const file = new File(['%PDF'], 'plan.pdf', { type: 'application/pdf' });
    fireEvent.paste(body, { clipboardData: { types: ['Files'], files: [file], items: [], getData: () => '' } });
    expect(await screen.findByText('editor.upload.errors.typeNotAllowed')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('never stores a javascript: link or a data: image from pasted HTML', async () => {
    const { body, blocks, onChange } = renderEditor();
    act(() => body.focus());
    const html =
      '<h2>Plan</h2><p><a href="javascript:alert(1)">bad</a> <a href="https://a.co">good</a></p>' +
      '<p>x</p><img src="data:image/png;base64,AAAA"><img src="https://a.co/i.png">';
    fireEvent.paste(body, {
      clipboardData: {
        types: ['text/html'],
        files: [],
        items: [],
        getData: (type: string) => (type === 'text/html' ? html : ''),
      },
    });
    await waitFor(() => expect(blocks()[0]).toMatchObject({ type: 'heading', props: { level: 2 } }));
    const stored = JSON.stringify(onChange.mock.lastCall);
    expect(stored).toContain('https://a.co');
    expect(stored).toContain('https://a.co/i.png');
    expect(stored).not.toContain('javascript:');
    expect(stored).not.toContain('data:image');
  });
});

describe('links', () => {
  it.each([
    ['https://a.co/x', 'https://a.co/x'],
    ['a.co/x', 'https://a.co/x'],
    ['me@a.co', 'mailto:me@a.co'],
    ['javascript:alert(1)', null],
    // eslint-disable-next-line sonarjs/no-clear-text-protocols -- the case that must be refused
    ['http://a.co', null],
    ['hello', null],
  ])('%s → %s', (input, link) => expect(toLink(input)).toBe(link));

  it('allows only https and mailto', () => {
    expect(isAllowedLink('mailto:me@a.co')).toBe(true);
    expect(isAllowedLink('data:text/html,x')).toBe(false);
  });
});

describe('nesting', () => {
  /** "First" and "Second" side by side at `depth`. */
  const nest = (depth: number, level = 1): EditorPartialBlock[] =>
    level === depth
      ? [text('First'), text('Second')]
      : [{ id: `level-${level}`, type: 'paragraph', content: '-', children: nest(depth, level + 1) }];

  it.each([
    [MAX_DEPTH - 1, 1],
    [MAX_DEPTH, 0], // the backend refuses deeper documents
  ])('Tab at level %i nests %i block', (depth, nested) => {
    const { body } = renderEditor({ initialBlocks: nest(depth) });
    const engine = getEngine(body);
    act(() => {
      body.focus();
      let end = 0;
      engine.state.doc.descendants((node, position) => {
        if (node.text === 'Second') end = position + node.nodeSize;
      });
      engine.commands.setTextSelection(end);
    });
    press(body, 'Tab', 'Tab');
    expect(document.querySelectorAll('[data-id="First"] [data-id="Second"].bn-block')).toHaveLength(nested);
  });
});

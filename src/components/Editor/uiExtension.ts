import { createExtension, createStore } from '@blocknote/core';

import { duplicateBlock, findBlockElement, getDepth, MAX_DEPTH } from './blockCommands';
import type { NotiqEditor } from './schema';

export interface BlockMenuTarget {
  blockId: string;
  /** Where the menu opens, in the viewport. */
  anchor: { top: number; left: number; height: number };
}

interface UiState {
  blockMenu: BlockMenuTarget | null;
  /** The link form in the formatting toolbar. */
  linkOpen: boolean;
}

/** Notiq's shortcuts, and the menus they open. */
export const NotiqUi = createExtension((context) => {
  const editor = context.editor as NotiqEditor;
  const store = createStore<UiState>({ blockMenu: null, linkOpen: false });
  const set = (change: Partial<UiState>) => store.setState((state) => ({ ...state, ...change }));

  const openBlockMenu = (blockId: string, element: Element | null = findBlockElement(editor, blockId)) => {
    if (!element) return;
    const { top, left, height } = element.getBoundingClientRect();
    set({ blockMenu: { blockId, anchor: { top, left, height } } });
  };

  return {
    key: 'notiqUi',
    store,
    openBlockMenu,
    closeBlockMenu: () => set({ blockMenu: null }),
    setLinkOpen: (linkOpen: boolean) => set({ linkOpen }),
    keyboardShortcuts: {
      'Mod-d': () => {
        if (!editor.isEditable) return false;
        duplicateBlock(editor, editor.getTextCursorPosition().block.id);
        return true;
      },
      'Mod-/': () => {
        if (!editor.isEditable) return false;
        openBlockMenu(editor.getTextCursorPosition().block.id);
        return true;
      },
      // Without a selection it falls through to the app, which opens search.
      'Mod-k': () => {
        const { selection } = editor.prosemirrorState;
        if (!editor.isEditable || selection.empty || !editor.getSelectedText()) return false;
        set({ linkOpen: true });
        return true;
      },
      Tab: () => {
        const { block } = editor.getTextCursorPosition();
        return block.type !== 'table' && block.type !== 'codeBlock' && getDepth(editor, block.id) >= MAX_DEPTH;
      },
    },
    // `>` makes a toggle, not BlockNote's quote. Its own quote and divider rules are off (see Editor.tsx).
    inputRules: [
      { find: /^>\s$/, replace: () => ({ type: 'toggleListItem', props: {} }) },
      { find: /^\p{Quotation_Mark}\s$/u, replace: () => ({ type: 'quote', props: {} }) },
      {
        find: /^---$/,
        replace: () => {
          // BlockNote leaves the cursor on the divider, where typing goes nowhere.
          const { id } = editor.getTextCursorPosition().block;
          queueMicrotask(() => {
            const divider = editor.getBlock(id);
            if (divider?.type !== 'divider') return;
            const next = editor.getNextBlock(id) ?? editor.insertBlocks([{ type: 'paragraph' }], id, 'after')[0];
            editor.setTextCursorPosition(next, 'start');
          });
          return { type: 'divider', props: {} };
        },
      },
    ],
  };
});

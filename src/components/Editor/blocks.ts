import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import {
  faCaretRight,
  faCircleInfo,
  faCode,
  faFont,
  faHeading,
  faImage,
  faListCheck,
  faListOl,
  faListUl,
  faMinus,
  faQuoteLeft,
  faTable,
} from '@fortawesome/free-solid-svg-icons';

import type { EditorBlock, EditorPartialBlock } from './schema';

export type BlockGroup = 'basic' | 'lists' | 'media' | 'advanced';

export interface BlockChoice {
  /** `editor.slash.<key>`, `<key>Hint` and `<key>Aliases` are its texts. */
  key: string;
  group: BlockGroup;
  icon: IconDefinition;
  /** Markdown shortcut, shown in the slash menu. */
  markdown?: string;
  /** What to insert. */
  block: EditorPartialBlock;
  /** Holds one run of text, so another text block can turn into it. */
  isText: boolean;
}

/** Every block the editor offers (docs/specs/block-editor.md §6), in menu order. */
export const BLOCKS: BlockChoice[] = [
  { key: 'text', group: 'basic', icon: faFont, block: { type: 'paragraph' }, isText: true },
  {
    key: 'h1',
    group: 'basic',
    icon: faHeading,
    markdown: '#',
    block: { type: 'heading', props: { level: 1 } },
    isText: true,
  },
  {
    key: 'h2',
    group: 'basic',
    icon: faHeading,
    markdown: '##',
    block: { type: 'heading', props: { level: 2 } },
    isText: true,
  },
  {
    key: 'h3',
    group: 'basic',
    icon: faHeading,
    markdown: '###',
    block: { type: 'heading', props: { level: 3 } },
    isText: true,
  },
  { key: 'quote', group: 'basic', icon: faQuoteLeft, markdown: '"', block: { type: 'quote' }, isText: true },
  { key: 'divider', group: 'basic', icon: faMinus, markdown: '---', block: { type: 'divider' }, isText: false },
  { key: 'bullet', group: 'lists', icon: faListUl, markdown: '-', block: { type: 'bulletListItem' }, isText: true },
  { key: 'number', group: 'lists', icon: faListOl, markdown: '1.', block: { type: 'numberedListItem' }, isText: true },
  { key: 'todo', group: 'lists', icon: faListCheck, markdown: '[]', block: { type: 'checkListItem' }, isText: true },
  { key: 'toggle', group: 'lists', icon: faCaretRight, markdown: '>', block: { type: 'toggleListItem' }, isText: true },
  { key: 'image', group: 'media', icon: faImage, block: { type: 'image' }, isText: false },
  { key: 'code', group: 'advanced', icon: faCode, markdown: '```', block: { type: 'codeBlock' }, isText: true },
  { key: 'callout', group: 'advanced', icon: faCircleInfo, block: { type: 'callout' }, isText: true },
  {
    key: 'table',
    group: 'advanced',
    icon: faTable,
    block: {
      type: 'table',
      content: {
        type: 'tableContent',
        headerRows: 1,
        rows: Array.from({ length: 3 }, () => ({ cells: ['', '', ''] })),
      },
    },
    isText: false,
  },
];

export const TEXT_BLOCKS = BLOCKS.filter(({ isText }) => isText);

/** The choice a block came from. */
export function findChoice(block: Pick<EditorBlock, 'type' | 'props'>): BlockChoice | undefined {
  if (block.type !== 'heading') return BLOCKS.find((choice) => choice.block.type === block.type);
  return BLOCKS.find((choice) => choice.key === `h${(block.props as { level: number }).level}`);
}

/** Stored by name; `editor.css` gives each one its light and dark color from the dsys tokens. */
export const COLORS = ['default', 'gray', 'blue', 'green', 'orange', 'purple', 'pink'];

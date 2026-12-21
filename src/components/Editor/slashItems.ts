import { FilePanelExtension, insertOrUpdateBlockForSlashMenu } from '@blocknote/core/extensions';

import { normalizeText } from '~/utils/text';

import { type BlockChoice, BLOCKS } from './blocks';
import type { NotiqEditor } from './schema';

type Translate = (key: string) => string;

/** `query` starts a word of the block's name or aliases, whatever the case and accents: "tieu de" finds "Tiêu đề". */
export function filterBlocks(query: string, t: Translate): BlockChoice[] {
  const needle = normalizeText(query.trim());
  return BLOCKS.filter(({ key }) => {
    const name = t(`editor.slash.${key}`);
    const aliases = t(`editor.slash.${key}Aliases`);
    const words = `${name} ${aliases}`.replace(/[,\s]+/g, ' ');
    return ` ${normalizeText(words)}`.includes(needle && ` ${needle}`);
  });
}

/** Turns the empty block the cursor is in into `choice`, or adds it below. */
export function insertChoice(editor: NotiqEditor, choice: BlockChoice) {
  const block = insertOrUpdateBlockForSlashMenu(editor, choice.block);
  if (block.type === 'image') editor.getExtension(FilePanelExtension)?.showMenu(block.id);
}

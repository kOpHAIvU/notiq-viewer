import type { BlockChoice } from './blocks';
import type { EditorBlock, EditorPartialBlock, NotiqEditor } from './schema';

/** The backend refuses documents nested deeper (notiq-backend docs/specs/document-validation.md). */
export const MAX_DEPTH = 20;

function withoutIds({ type, props, content, children }: EditorBlock): EditorPartialBlock {
  return { type, props, content, children: children.map(withoutIds) } as EditorPartialBlock;
}

export function duplicateBlock(editor: NotiqEditor, blockId: string) {
  const block = editor.getBlock(blockId);
  if (!block) return;
  const [copy] = editor.insertBlocks([withoutIds(block)], block, 'after');
  editor.setTextCursorPosition(copy, 'end');
}

export function deleteBlock(editor: NotiqEditor, blockId: string) {
  if (editor.getBlock(blockId)) editor.removeBlocks([blockId]);
}

export function turnInto(editor: NotiqEditor, blockId: string, { block }: BlockChoice) {
  if (editor.getBlock(blockId))
    editor.updateBlock(blockId, { type: block.type, props: block.props } as EditorPartialBlock);
}

export type ColorProp = 'textColor' | 'backgroundColor';

export function setBlockColor(editor: NotiqEditor, blockId: string, prop: ColorProp, color: string) {
  editor.updateBlock(blockId, { props: { [prop]: color } });
}

export const hasColor = (editor: NotiqEditor, block: EditorBlock, prop: ColorProp) =>
  prop in editor.schema.blockSchema[block.type].propSchema;

/** 1 for a top-level block. */
export function getDepth(editor: NotiqEditor, blockId: string): number {
  const parent = editor.getParentBlock(blockId);
  return parent ? getDepth(editor, parent.id) + 1 : 1;
}

/** The element that shows a block, without its children. */
export function findBlockElement(editor: NotiqEditor, blockId: string): HTMLElement | null {
  const blocks = editor.domElement?.querySelectorAll<HTMLElement>('.bn-block[data-id]') ?? [];
  const block = [...blocks].find((element) => element.dataset.id === blockId);
  return block?.querySelector<HTMLElement>('.bn-block-content') ?? null;
}

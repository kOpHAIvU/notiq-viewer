import { useBlockNoteEditor, useEditorState } from '@blocknote/react';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faBold, faCode, faItalic, faStrikethrough, faUnderline } from '@fortawesome/free-solid-svg-icons';

import { findChoice } from './blocks';
import { schema } from './schema';

export type TextStyle = 'bold' | 'italic' | 'underline' | 'strike' | 'code';

interface StyleChoice {
  style: TextStyle;
  icon: IconDefinition;
  shortcut: { code: string; shift?: boolean };
}

export const STYLES: StyleChoice[] = [
  { style: 'bold', icon: faBold, shortcut: { code: 'KeyB' } },
  { style: 'italic', icon: faItalic, shortcut: { code: 'KeyI' } },
  { style: 'underline', icon: faUnderline, shortcut: { code: 'KeyU' } },
  { style: 'strike', icon: faStrikethrough, shortcut: { code: 'KeyS', shift: true } },
  { style: 'code', icon: faCode, shortcut: { code: 'KeyE' } },
];

/** What the toolbar shows about the selection. Null where text can't be formatted: code, images, dividers. */
export function useFormatting() {
  const editor = useBlockNoteEditor(schema);
  const state = useEditorState({
    editor,
    selector: () => {
      const { block } = editor.getTextCursorPosition();
      const { content } = editor.schema.blockSchema[block.type];
      if (!editor.isEditable || (content !== 'inline' && content !== 'table')) return null;
      const { textColor = 'default', backgroundColor = 'default', ...styles } = editor.getActiveStyles();
      return {
        blockId: block.id,
        choice: findChoice(block)?.key ?? 'text',
        canTurnInto: content === 'inline',
        styles,
        colors: { textColor: String(textColor), backgroundColor: String(backgroundColor) },
        url: editor.getSelectedLinkUrl(),
      };
    },
  });

  const toggle = (style: TextStyle) => {
    editor.focus();
    editor.toggleStyles({ [style]: true });
  };

  return { editor, state, toggle };
}

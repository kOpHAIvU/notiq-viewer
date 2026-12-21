import { SideMenuExtension, SuggestionMenu } from '@blocknote/core/extensions';
import {
  type FloatingUIOptions,
  SideMenuController,
  useBlockNoteEditor,
  useExtension,
  useExtensionState,
} from '@blocknote/react';
import { faGripVertical, faPlus } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

import { schema } from './schema';
import { NotiqUi } from './uiExtension';

type Middleware = NonNullable<NonNullable<FloatingUIOptions['useFloatingOptions']>['middleware']>[number];

/** Centers the buttons on the block's first line, whatever its text size. */
const centerOnFirstLine: Middleware = {
  name: 'centerOnFirstLine',
  fn: ({ x, y, rects, elements }) => {
    const { reference } = elements;
    const block = reference instanceof Element ? reference : reference.contextElement;
    const content = block?.querySelector('.bn-block-content');
    if (!block || !content) return {};
    const style = getComputedStyle(content.querySelector('.bn-inline-content') ?? content);
    const line = Number.parseFloat(style.lineHeight) || rects.floating.height;
    const top = content.getBoundingClientRect().top - block.getBoundingClientRect().top;
    const padding = Number.parseFloat(getComputedStyle(content).paddingTop) || 0;
    return { x: x - 4, y: y + top + padding + (line - rects.floating.height) / 2 };
  },
};

const FLOATING_OPTIONS: FloatingUIOptions = { useFloatingOptions: { middleware: [centerOnFirstLine] } };

function SideMenuButtons() {
  const { t } = useTranslation();
  const editor = useBlockNoteEditor(schema);
  const sideMenu = useExtension(SideMenuExtension);
  const slashMenu = useExtension(SuggestionMenu);
  const { openBlockMenu } = useExtension(NotiqUi);
  const blockId = useExtensionState(SideMenuExtension, { selector: (state) => state?.blockId });
  if (blockId === undefined) return null;

  const addBlock = () => {
    const block = editor.getBlock(blockId);
    if (!block) return;
    const isEmpty = Array.isArray(block.content) && block.content.length === 0;
    editor.setTextCursorPosition(isEmpty ? block : editor.insertBlocks([{ type: 'paragraph' }], block, 'after')[0]);
    slashMenu.openSuggestionMenu('/');
  };

  return (
    <div className="flex">
      <Button variant="ghost" size="icon-xs" aria-label={t('editor.addBlock')} onClick={addBlock}>
        <Icon icon={faPlus} />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={t('editor.dragHandle')}
        aria-haspopup="menu"
        className="cursor-grab"
        draggable
        onDragStart={(event) => sideMenu.blockDragStart(event, blockId)}
        onDragEnd={() => sideMenu.blockDragEnd()}
        onClick={(event) => {
          sideMenu.freezeMenu();
          openBlockMenu(blockId, event.currentTarget);
        }}
      >
        <Icon icon={faGripVertical} />
      </Button>
    </div>
  );
}

/** ＋ and ⠿ left of the hovered block. */
export function BlockSideMenu() {
  return <SideMenuController sideMenu={SideMenuButtons} floatingUIOptions={FLOATING_OPTIONS} />;
}

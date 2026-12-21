import { SuggestionMenu } from '@blocknote/core/extensions';
import { MobileFormattingToolbarController, useExtension } from '@blocknote/react';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faFont, faImage, faPlus } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon, Toggle } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

import { BLOCKS } from './blocks';
import { insertChoice } from './slashItems';
import { NotiqUi } from './uiExtension';
import { STYLES, useFormatting } from './useFormatting';

const IMAGE = BLOCKS.find(({ key }) => key === 'image');

function ToolbarButton({ icon, label, onClick }: { icon: IconDefinition; label: string; onClick: () => void }) {
  return (
    // Losing focus would close the keyboard, and the toolbar with it.
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon icon={icon} />
    </Button>
  );
}

function Toolbar() {
  const { t } = useTranslation();
  const { editor, state, toggle } = useFormatting();
  const slashMenu = useExtension(SuggestionMenu);
  const { openBlockMenu } = useExtension(NotiqUi);

  return (
    <div
      role="toolbar"
      aria-label={t('editor.format.label')}
      className="flex h-13 w-full items-center gap-1 border-t border-border bg-sidebar px-2"
    >
      <ToolbarButton icon={faPlus} label={t('editor.addBlock')} onClick={() => slashMenu.openSuggestionMenu('/')} />
      <ToolbarButton
        icon={faFont}
        label={t('editor.block.turnInto')}
        onClick={() => {
          const { id } = editor.getTextCursorPosition().block;
          openBlockMenu(id);
          editor.blur();
        }}
      />
      {STYLES.slice(0, 2).map(({ style, icon }) => (
        <Toggle
          key={style}
          size="lg"
          disabled={!state}
          aria-label={t(`editor.format.${style}`)}
          pressed={Boolean(state?.styles[style])}
          onMouseDown={(event) => event.preventDefault()}
          onPressedChange={() => toggle(style)}
        >
          <Icon icon={icon} />
        </Toggle>
      ))}
      <ToolbarButton
        icon={faImage}
        label={t('editor.slash.image')}
        onClick={() => {
          if (IMAGE) insertChoice(editor, IMAGE);
        }}
      />
      <Button variant="ghost" className="ml-auto" onClick={() => editor.blur()}>
        {t('editor.done')}
      </Button>
    </div>
  );
}

/** Pinned above the on-screen keyboard while typing. */
export function TouchToolbar() {
  return <MobileFormattingToolbarController formattingToolbar={Toolbar} />;
}

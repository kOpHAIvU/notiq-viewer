import { FormattingToolbarController, type FloatingUIOptions, useExtension, useExtensionState } from '@blocknote/react';
import { faLink, faPalette } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  Icon,
  Kbd,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vulh/dsys';
import { type MouseEvent, type ReactElement, useCallback } from 'react';

import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';

import { type ColorProp, turnInto } from './blockCommands';
import { TEXT_BLOCKS } from './blocks';
import { ColorGrid } from './ColorGrid';
import { LinkForm } from './LinkForm';
import { NotiqUi } from './uiExtension';
import { STYLES, useFormatting } from './useFormatting';

/** dsys menus render in the body. A click in one isn't a click outside the toolbar. */
const FLOATING_OPTIONS: FloatingUIOptions = {
  useDismissProps: {
    outsidePress: (event) =>
      !(event.target instanceof Element && event.target.closest('[data-radix-popper-content-wrapper]')),
  },
};

/** Clicking a button must not take the selection away from the editor. */
const keepSelection = (event: MouseEvent) => event.preventDefault();

function Hint({ label, shortcut, children }: { label: string; shortcut?: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        {label} {shortcut && <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

function Toolbar() {
  const { t } = useTranslation();
  const { editor, state, toggle } = useFormatting();
  // Focus in a dsys menu, which renders in the body, still counts as focus in the editor. The toolbar closes otherwise.
  const { setLinkOpen } = useExtension(NotiqUi);
  const linkOpen = useExtensionState(NotiqUi, { selector: (ui) => ui.linkOpen });
  const editorUiRef = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return undefined;
      editor.registerPortalElement(element);
      return () => editor.unregisterPortalElement(element);
    },
    [editor],
  );
  if (!state) return null;

  const setColor = (prop: ColorProp, color: string) => {
    if (color === 'default') editor.removeStyles({ [prop]: color });
    else editor.addStyles({ [prop]: color });
  };
  const closeLink = () => {
    setLinkOpen(false);
    editor.focus();
  };

  return (
    <div
      role="toolbar"
      aria-label={t('editor.format.label')}
      className="flex items-center gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-[var(--overlay-shadow)]"
    >
      {state.canTurnInto && (
        <>
          <Select
            value={state.choice}
            onValueChange={(key) => {
              const choice = TEXT_BLOCKS.find((item) => item.key === key);
              if (choice) turnInto(editor, state.blockId, choice);
            }}
          >
            <SelectTrigger size="sm" aria-label={t('editor.block.turnInto')} className="border-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              ref={editorUiRef}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                editor.focus();
              }}
            >
              {TEXT_BLOCKS.map(({ key }) => (
                <SelectItem key={key} value={key}>
                  {t(`editor.slash.${key}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
        </>
      )}
      {STYLES.map(({ style, icon, shortcut }) => (
        <Hint key={style} label={t(`editor.format.${style}`)} shortcut={getShortcutLabel(shortcut)}>
          <Toggle
            size="sm"
            aria-label={t(`editor.format.${style}`)}
            aria-pressed={Boolean(state.styles[style])}
            pressed={Boolean(state.styles[style])}
            onMouseDown={keepSelection}
            onPressedChange={() => toggle(style)}
          >
            <Icon icon={icon} />
          </Toggle>
        </Hint>
      ))}
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
      <Popover open={linkOpen} onOpenChange={setLinkOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('editor.format.link')}
            title={`${t('editor.format.link')} ${getShortcutLabel({ code: 'KeyK' })}`}
            onMouseDown={keepSelection}
          >
            <Icon icon={faLink} />
          </Button>
        </PopoverTrigger>
        <PopoverContent ref={editorUiRef} className="w-auto p-2" onCloseAutoFocus={(event) => event.preventDefault()}>
          <LinkForm
            url={state.url}
            onSubmit={(url) => {
              editor.createLink(url);
              closeLink();
            }}
            onRemove={
              state.url
                ? () => {
                    editor.deleteLink();
                    closeLink();
                  }
                : undefined
            }
          />
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('editor.format.color')}
            title={t('editor.format.color')}
            onMouseDown={keepSelection}
          >
            <Icon icon={faPalette} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          ref={editorUiRef}
          className="w-auto p-1"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            editor.focus();
          }}
        >
          <ColorGrid
            prop="textColor"
            value={state.colors.textColor}
            onChange={(color) => setColor('textColor', color)}
          />
          <ColorGrid
            prop="backgroundColor"
            value={state.colors.backgroundColor}
            onChange={(color) => setColor('backgroundColor', color)}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** Above the selection. */
export function FormattingToolbar() {
  return <FormattingToolbarController formattingToolbar={Toolbar} floatingUIOptions={FLOATING_OPTIONS} />;
}

import { SideMenuExtension } from '@blocknote/core/extensions';
import { useBlockNoteEditor, useExtension, useExtensionState } from '@blocknote/react';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { faClone, faLink, faPalette, faRepeat, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Icon,
  Text,
  toast,
} from '@vulh/dsys';
import type { KeyboardEvent } from 'react';

import { ROUTERS } from '~/constants/routers';
import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';

import { type ColorProp, deleteBlock, duplicateBlock, hasColor, setBlockColor, turnInto } from './blockCommands';
import { findChoice, TEXT_BLOCKS } from './blocks';
import { ColorGrid } from './ColorGrid';
import { getBlockHash } from './links';
import { type EditorBlock, type NotiqEditor, schema } from './schema';
import { type BlockMenuTarget, NotiqUi } from './uiExtension';

interface MenuProps {
  editor: NotiqEditor;
  block: EditorBlock;
  target: BlockMenuTarget;
  onClose: () => void;
  onCopyLink: () => void;
}

const COLOR_PROPS: ColorProp[] = ['textColor', 'backgroundColor'];

function BlockColors({ editor, block, onPick }: Pick<MenuProps, 'editor' | 'block'> & { onPick: () => void }) {
  return COLOR_PROPS.filter((prop) => hasColor(editor, block, prop)).map((prop) => (
    <ColorGrid
      key={prop}
      prop={prop}
      value={(block.props as Partial<Record<ColorProp, string>>)[prop] ?? 'default'}
      onChange={(color) => {
        setBlockColor(editor, block.id, prop, color);
        onPick();
      }}
    />
  ));
}

function DesktopBlockMenu({ editor, block, target, onClose, onCopyLink }: MenuProps) {
  const { t } = useTranslation();
  const current = findChoice(block);
  const hasColors = COLOR_PROPS.some((prop) => hasColor(editor, block, prop));

  const handleKeyDown = (event: KeyboardEvent) => {
    const isDuplicate = event.code === 'KeyD' && (event.metaKey || event.ctrlKey);
    if (event.key !== 'Delete' && !isDuplicate) return;
    event.preventDefault();
    event.stopPropagation(); // the app's ⌘D duplicates the page
    if (isDuplicate) duplicateBlock(editor, block.id);
    else deleteBlock(editor, block.id);
    onClose();
  };

  return (
    <DropdownMenu
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {/* The menu opens from the handle or from ⌘/, so it hangs on an invisible anchor instead of a button. */}
      <DropdownMenuTrigger asChild>
        <span
          aria-label={t('editor.dragHandle')}
          className="pointer-events-none fixed w-0"
          style={target.anchor}
          tabIndex={-1}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="left"
        align="start"
        className="w-56"
        onKeyDown={handleKeyDown}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          editor.focus();
        }}
      >
        <DropdownMenuItem variant="destructive" onSelect={() => deleteBlock(editor, block.id)}>
          <Icon icon={faTrashCan} />
          {t('editor.block.delete')}
          <DropdownMenuShortcut>Del</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => duplicateBlock(editor, block.id)}>
          <Icon icon={faClone} />
          {t('editor.block.duplicate')}
          <DropdownMenuShortcut>{getShortcutLabel({ code: 'KeyD' })}</DropdownMenuShortcut>
        </DropdownMenuItem>
        {current?.isText && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Icon icon={faRepeat} />
              {t('editor.block.turnInto')}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {TEXT_BLOCKS.map((choice) => (
                <DropdownMenuItem
                  key={choice.key}
                  disabled={choice === current}
                  onSelect={() => turnInto(editor, block.id, choice)}
                >
                  <Icon icon={choice.icon} />
                  {t(`editor.slash.${choice.key}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        {hasColors && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Icon icon={faPalette} />
              {t('editor.block.color')}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <BlockColors editor={editor} block={block} onPick={onClose} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onCopyLink}>
          <Icon icon={faLink} />
          {t('editor.block.copyLink')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DrawerItem({ icon, label, onSelect }: { icon: IconDefinition; label: string; onSelect: () => void }) {
  return (
    <Button variant="ghost" className="h-11 w-full justify-start" onClick={onSelect}>
      <Icon icon={icon} />
      {label}
    </Button>
  );
}

function TouchBlockMenu({ editor, block, onClose, onCopyLink }: MenuProps) {
  const { t } = useTranslation();
  const current = findChoice(block);
  const run = (action: () => void) => () => {
    action();
    onClose();
  };

  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle className="sr-only">{t('editor.dragHandle')}</DrawerTitle>
        <div className="overflow-y-auto p-2 pb-6">
          <DrawerItem
            icon={faTrashCan}
            label={t('editor.block.delete')}
            onSelect={run(() => deleteBlock(editor, block.id))}
          />
          <DrawerItem
            icon={faClone}
            label={t('editor.block.duplicate')}
            onSelect={run(() => duplicateBlock(editor, block.id))}
          />
          <DrawerItem icon={faLink} label={t('editor.block.copyLink')} onSelect={run(onCopyLink)} />
          <BlockColors editor={editor} block={block} onPick={onClose} />
          {current?.isText && (
            <div role="group" aria-label={t('editor.block.turnInto')}>
              <Text size="xs" variant="muted" aria-hidden className="px-1 pt-3 pb-1 font-medium">
                {t('editor.block.turnInto')}
              </Text>
              {TEXT_BLOCKS.filter((choice) => choice !== current).map((choice) => (
                <DrawerItem
                  key={choice.key}
                  icon={choice.icon}
                  label={t(`editor.slash.${choice.key}`)}
                  onSelect={run(() => turnInto(editor, block.id, choice))}
                />
              ))}
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** What to do with one block: a menu beside it, or a drawer on a phone. */
export function BlockMenu({ pageId, touch }: { pageId: string; touch: boolean }) {
  const { t } = useTranslation();
  const editor = useBlockNoteEditor(schema);
  const sideMenu = useExtension(SideMenuExtension);
  const { closeBlockMenu } = useExtension(NotiqUi);
  const target = useExtensionState(NotiqUi, { selector: (state) => state.blockMenu });
  const block = target && editor.getBlock(target.blockId);
  if (!target || !block) return null;

  const props: MenuProps = {
    editor,
    block,
    target,
    onClose: () => {
      closeBlockMenu();
      sideMenu.unfreezeMenu({ restoreFocus: false });
    },
    onCopyLink: () => {
      const url = `${window.location.origin}${ROUTERS.PAGE(pageId)}${getBlockHash(block.id)}`;
      navigator.clipboard.writeText(url).then(
        () => toast.success(t('page.menu.linkCopied')),
        () => toast.error(t('editor.block.copyFailed')),
      );
    },
  };

  return (
    <>
      <style>{`.bn-block[data-id=${JSON.stringify(block.id)}] > .bn-block-content { background: var(--accent); border-radius: calc(var(--radius) - 4px); }`}</style>
      {touch ? <TouchBlockMenu {...props} /> : <DesktopBlockMenu {...props} />}
    </>
  );
}

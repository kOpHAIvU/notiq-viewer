import { faArrowRight, faClone, faLink, faPen, faSort, faStar, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  Icon,
  Text,
  useSidebar,
} from '@vulh/dsys';
import { useRef } from 'react';

import { ROW_SHORTCUTS } from '~/constants/pageShortcuts';
import { useFormatDate } from '~/hooks/useFormatDate';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow } from '~/interfaces/page.interface';

import { useSidebarPages } from './SidebarPagesContext';

const DROPDOWN = {
  Item: DropdownMenuItem,
  Label: DropdownMenuLabel,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
};

const CONTEXT = {
  Item: ContextMenuItem,
  Label: ContextMenuLabel,
  Separator: ContextMenuSeparator,
  Shortcut: ContextMenuShortcut,
};

interface RowMenuProps {
  page: PageRow;
  /** `dropdown` opens from "…", `context` on right-click or long-press. */
  as: 'dropdown' | 'context';
  /** Only rows of the tree can be put in another order. */
  canReorder: boolean;
  onRename: () => void;
}

export function RowMenu({ page, as, canReorder, onRename }: RowMenuProps) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const profile = useGetCurrentUser();
  const { isMobile } = useSidebar();
  const { actions, onMove, onReorderingChange } = useSidebarPages();
  const renameNext = useRef(false);
  const { Item, Label, Separator, Shortcut } = as === 'dropdown' ? DROPDOWN : CONTEXT;

  const contentProps = {
    className: 'w-max min-w-60 max-w-[calc(100vw-1rem)] max-md:**:[[role=menuitem]]:min-h-11',
    // The rename field opens once the menu has let go of the focus; otherwise the menu would take it back.
    onCloseAutoFocus: (event: Event) => {
      if (!renameNext.current) return;
      renameNext.current = false;
      event.preventDefault();
      onRename();
    },
  };

  const items = (
    <>
      <Item
        onSelect={() => {
          void actions.change(page.id, { isFavorite: !page.isFavorite }, { isFavorite: page.isFavorite });
        }}
      >
        <Icon icon={faStar} />
        {t(page.isFavorite ? 'sidebar.menu.unfavorite' : 'sidebar.menu.favorite')}
      </Item>
      <Item
        onSelect={() => {
          void actions.copyLink(page.id);
        }}
      >
        <Icon icon={faLink} />
        {t('sidebar.menu.copyLink')}
        <Shortcut>{getShortcutLabel(ROW_SHORTCUTS.copyLink)}</Shortcut>
      </Item>
      <Item
        onSelect={() => {
          void actions.duplicate(page);
        }}
      >
        <Icon icon={faClone} />
        {t('sidebar.menu.duplicate')}
        <Shortcut>{getShortcutLabel(ROW_SHORTCUTS.duplicate)}</Shortcut>
      </Item>
      <Item
        onSelect={() => {
          renameNext.current = true;
        }}
      >
        <Icon icon={faPen} />
        {t('sidebar.menu.rename')}
        <Shortcut>{getShortcutLabel(ROW_SHORTCUTS.rename)}</Shortcut>
      </Item>
      <Item onSelect={() => onMove(page)}>
        <Icon icon={faArrowRight} />
        {t('sidebar.menu.moveTo')}
        <Shortcut>{getShortcutLabel(ROW_SHORTCUTS.moveTo)}</Shortcut>
      </Item>
      {canReorder && isMobile && (
        <Item onSelect={() => onReorderingChange(true)}>
          <Icon icon={faSort} />
          {t('sidebar.menu.reorder')}
        </Item>
      )}
      <Separator />
      <Item
        variant="destructive"
        onSelect={() => {
          void actions.trash(page);
        }}
      >
        <Icon icon={faTrashCan} />
        {t('sidebar.menu.trash')}
        <Shortcut>Del</Shortcut>
      </Item>
      <Separator />
      <Label className="font-normal">
        <Text size="xs" variant="muted">
          {t('sidebar.menu.editedBy', {
            name: profile?.fullName || profile?.email,
            when: formatDate(page.updatedAt),
          })}
        </Text>
      </Label>
    </>
  );

  return as === 'dropdown' ? (
    <DropdownMenuContent align="start" side="right" {...contentProps}>
      {items}
    </DropdownMenuContent>
  ) : (
    <ContextMenuContent {...contentProps}>{items}</ContextMenuContent>
  );
}

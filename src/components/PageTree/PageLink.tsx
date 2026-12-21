import type { DraggableSyntheticListeners } from '@dnd-kit/core';
import { faEllipsis, faPlus } from '@fortawesome/free-solid-svg-icons';
import {
  cn,
  ContextMenu,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuTrigger,
  Icon,
  Input,
  Popover,
  PopoverAnchor,
  PopoverContent,
  SidebarMenuAction,
  SidebarMenuButton,
  useSidebar,
} from '@vulh/dsys';
import Link from 'next/link';
import { type PointerEvent, type ReactNode, type Ref, type SubmitEvent, useState } from 'react';

import { PageIcon } from '~/components/PageIcon';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow } from '~/interfaces/page.interface';
import { TITLE_MAX_LENGTH, toTitle } from '~/utils/text';

import { RowMenu } from './RowMenu';
import { useSidebarPages } from './SidebarPagesContext';

/** What's open on a row. The tree also opens these from the keyboard. */
export function useRowState() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  return { menuOpen, setMenuOpen, renaming, setRenaming };
}

// Shown on hover and focus. A touch screen that's wide enough for these buttons can't hover, so there they stay.
const ACTION_CLASS = '[@media(hover:none)]:opacity-100 [[role=treeitem]:focus>[data-row]>&]:opacity-100';

interface PageLinkProps {
  page: PageRow;
  state: ReturnType<typeof useRowState>;
  /** Before the link: the tree's caret. */
  start?: ReactNode;
  /** After the link: the drag handle on a phone. */
  end?: ReactNode;
  /** In the tree, where the row takes the focus instead of the link, and can have pages inside. */
  inTree?: boolean;
  /** Tree rows: whether Tab reaches this row's buttons. */
  tabbable?: boolean;
  dragListeners?: DraggableSyntheticListeners;
  isDragging?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** One page in the sidebar: link, "…" menu, right-click menu, rename field, and "+" in the tree. */
export function PageLink({
  page,
  state,
  start,
  end,
  inTree = false,
  tabbable = true,
  dragListeners,
  isDragging = false,
  className,
  ref,
}: PageLinkProps) {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();
  const { activeId, actions, onAddChild } = useSidebarPages();
  const title = page.title || t('page.title.untitled');
  const buttonTabIndex = tabbable ? undefined : -1;
  const openRename = () => state.setRenaming(true);

  const rename = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = toTitle((event.currentTarget.elements.namedItem('title') as HTMLInputElement).value).trim();
    state.setRenaming(false);
    if (next !== page.title) void actions.change(page.id, { title: next }, { title: page.title });
  };

  // From 768 px a long press lifts the row instead; the menu is on "…".
  const keepLongPressForDragging = (event: PointerEvent) => {
    if (!isMobile && event.pointerType === 'touch') event.preventDefault();
  };

  return (
    <Popover open={state.renaming} onOpenChange={state.setRenaming}>
      <ContextMenu>
        <PopoverAnchor asChild>
          <ContextMenuTrigger
            asChild
            onPointerDown={keepLongPressForDragging}
            onContextMenu={(event) => {
              if (isDragging) event.preventDefault();
            }}
          >
            <div ref={ref} data-row className={cn('group/menu-item relative rounded-md', className)}>
              {start}
              <SidebarMenuButton
                asChild
                isActive={page.id === activeId}
                size={isMobile ? 'lg' : 'default'}
                className={cn(
                  'group-has-data-[sidebar=menu-action]/menu-item:pr-2',
                  inTree
                    ? 'pl-8 group-focus-within/menu-item:pr-14! group-hover/menu-item:pr-14! max-md:pl-12 [@media(hover:none)]:pr-14!'
                    : 'group-focus-within/menu-item:pr-8! group-hover/menu-item:pr-8! [@media(hover:none)]:pr-8!',
                )}
              >
                <Link
                  href={ROUTERS.PAGE(page.id)}
                  draggable={false} // the browser's own link dragging would take over
                  tabIndex={inTree ? -1 : undefined}
                  {...dragListeners}
                >
                  <PageIcon icon={page.icon} />
                  <span className="truncate">{title}</span>
                </Link>
              </SidebarMenuButton>
              {!isMobile && (
                <DropdownMenu open={state.menuOpen} onOpenChange={state.setMenuOpen}>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuAction
                      showOnHover
                      tabIndex={buttonTabIndex}
                      className={cn(ACTION_CLASS, inTree && 'right-7')}
                      aria-label={t('sidebar.rowMenu', { title })}
                    >
                      <Icon icon={faEllipsis} />
                    </SidebarMenuAction>
                  </DropdownMenuTrigger>
                  <RowMenu page={page} as="dropdown" canReorder={inTree} onRename={openRename} />
                </DropdownMenu>
              )}
              {!isMobile && inTree && (
                <SidebarMenuAction
                  showOnHover
                  tabIndex={buttonTabIndex}
                  className={ACTION_CLASS}
                  aria-label={t('sidebar.addChild', { title })}
                  onClick={() => onAddChild(page.id)}
                >
                  <Icon icon={faPlus} />
                </SidebarMenuAction>
              )}
              {end}
            </div>
          </ContextMenuTrigger>
        </PopoverAnchor>
        <RowMenu page={page} as="context" canReorder={inTree} onRename={openRename} />
      </ContextMenu>
      <PopoverContent align="start" className="w-72 p-2">
        <form onSubmit={rename}>
          <Input
            name="title"
            defaultValue={page.title}
            maxLength={TITLE_MAX_LENGTH}
            autoComplete="off"
            placeholder={t('page.title.untitled')}
            aria-label={t('sidebar.renameLabel')}
            onFocus={(event) => event.target.select()}
          />
        </form>
      </PopoverContent>
    </Popover>
  );
}

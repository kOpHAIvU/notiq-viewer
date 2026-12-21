import { useQuery } from '@apollo/client';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { faChevronRight, faGripVertical } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Icon,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  Text,
  useSidebar,
} from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useRef } from 'react';

import { ROW_SHORTCUTS } from '~/constants/pageShortcuts';
import { ROUTERS } from '~/constants/routers';
import { GET_CHILD_PAGES } from '~/graphql/queries/page';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow as PageRowData } from '~/interfaces/page.interface';
import { collapsePage, expandPages } from '~/utils/expandedPages';

import { PageLink, useRowState } from './PageLink';
import { useSidebarPages } from './SidebarPagesContext';
import { useTree } from './TreeContext';

const MAX_INDENT_DEPTH = 4;
const ROOT_SKELETONS = ['a', 'b', 'c', 'd', 'e'];
const ROW_SELECTOR = '[role=treeitem]';

function focusRow(row: Element, step: -1 | 1) {
  const rows = [...(row.closest('[role=tree]')?.querySelectorAll<HTMLElement>(ROW_SELECTOR) ?? [])];
  rows[rows.indexOf(row as HTMLElement) + step]?.focus();
}

function focusEdge(row: Element, edge: 0 | -1) {
  [...(row.closest('[role=tree]')?.querySelectorAll<HTMLElement>(ROW_SELECTOR) ?? [])].at(edge)?.focus();
}

/** Keyboard control of one row, following the ARIA tree pattern plus the row menu's shortcuts. */
function useRowKeys(page: PageRowData, expanded: boolean, state: ReturnType<typeof useRowState>) {
  const router = useRouter();
  const { actions, onMove } = useSidebarPages();
  const { drag } = useTree();

  const openMenu = () => state.setMenuOpen(true);
  const open = () => {
    if (page.hasChildren) expandPages([page.id]);
  };
  const goInside = (row: HTMLElement) => row.querySelector<HTMLElement>(ROW_SELECTOR)?.focus();
  const goToParent = (row: HTMLElement) => row.parentElement?.closest<HTMLElement>(ROW_SELECTOR)?.focus();
  const keys: Record<string, (row: HTMLElement) => void> = {
    ArrowDown: (row) => focusRow(row, 1),
    ArrowUp: (row) => focusRow(row, -1),
    ArrowRight: expanded ? goInside : open,
    ArrowLeft: expanded ? () => collapsePage(page.id) : goToParent,
    Home: (row) => focusEdge(row, 0),
    End: (row) => focusEdge(row, -1),
    Enter: () => router.push(ROUTERS.PAGE(page.id)),
    ' ': () => drag.liftWithKeyboard(page),
    F2: () => state.setRenaming(true),
    ContextMenu: openMenu,
    'Shift+F10': openMenu,
    Delete: () => {
      void actions.trash(page);
    },
  };
  const commands = [
    {
      shortcut: ROW_SHORTCUTS.copyLink,
      run: () => {
        void actions.copyLink(page.id);
      },
    },
    {
      shortcut: ROW_SHORTCUTS.duplicate,
      run: () => {
        void actions.duplicate(page);
      },
    },
    { shortcut: ROW_SHORTCUTS.rename, run: () => state.setRenaming(true) },
    { shortcut: ROW_SHORTCUTS.moveTo, run: () => onMove(page) },
  ];

  const handleLifted = (key: string) => {
    if (key === ' ' || key === 'Enter') void drag.drop();
    else if (key === 'Escape') drag.cancel();
    else return drag.step(key);
    return true;
  };

  const handleCommand = ({ code, shiftKey, altKey }: KeyboardEvent) => {
    const command = commands.find(
      ({ shortcut }) => shortcut.code === code && Boolean('shift' in shortcut && shortcut.shift) === shiftKey,
    );
    if (!command || altKey) return false;
    command.run();
    return true;
  };

  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    if (drag.byKeyboard) return handleLifted(event.key);
    if (event.metaKey || event.ctrlKey) return handleCommand(event);
    const run = keys[`${event.shiftKey ? 'Shift+' : ''}${event.key}`];
    if (!run || event.altKey) return false;
    run(event.currentTarget);
    return true;
  };

  return (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as Element;
    // Not from a row inside this one, its buttons, or its menus (React sends those here too).
    if (target.closest(ROW_SELECTOR) !== event.currentTarget || target.closest('button')) return;
    if (!handleKey(event)) return;
    event.preventDefault();
    event.stopPropagation(); // the open page has some of the same shortcuts
  };
}

function DropLine({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      data-testid="drop-line"
      className={cn('pointer-events-none absolute inset-x-0 z-10 h-0.5 rounded-full bg-primary', className)}
    />
  );
}

function PageRow({ page, depth }: { page: PageRowData; depth: number }) {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();
  const { activeId, reordering } = useSidebarPages();
  const { drag, expanded: expandedIds, tabStopId } = useTree();
  const state = useRowState();
  const rowRef = useRef<HTMLLIElement>(null);
  const active = page.id === activeId;
  const expanded = page.hasChildren && expandedIds.has(page.id);
  const onKeyDown = useRowKeys(page, expanded, state);

  const { setNodeRef: setDropRef } = useDroppable({ id: page.id });
  const {
    setNodeRef: setDragRef,
    listeners,
    attributes,
  } = useDraggable({ id: page.id, disabled: isMobile && !reordering });

  useEffect(() => {
    // Optional call: jsdom doesn't have it.
    if (active) rowRef.current?.querySelector('[data-row]')?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const title = page.title || t('page.title.untitled');
  const zone = drag.target?.overId === page.id ? drag.target.zone : undefined;
  const isDragging = drag.page?.id === page.id;
  const isTabStop = page.id === tabStopId;

  return (
    <Collapsible
      asChild
      open={expanded}
      onOpenChange={(open) => (open ? expandPages([page.id]) : collapsePage(page.id))}
    >
      <li
        ref={rowRef}
        role="treeitem"
        data-page-id={page.id}
        tabIndex={isTabStop ? 0 : -1}
        aria-label={title}
        aria-level={depth + 1}
        aria-expanded={page.hasChildren ? expanded : undefined}
        aria-selected={active}
        aria-describedby={attributes['aria-describedby']}
        className="relative outline-none [&:focus-visible>[data-row]]:ring-2 [&:focus-visible>[data-row]]:ring-sidebar-ring"
        onKeyDown={onKeyDown}
      >
        {zone === 'before' && <DropLine className="-top-[3px]" />}
        <PageLink
          ref={(element) => {
            setDropRef(element);
            setDragRef(element);
          }}
          page={page}
          state={state}
          inTree
          tabbable={isTabStop}
          isDragging={isDragging}
          dragListeners={isMobile ? undefined : listeners}
          className={cn(
            isDragging && 'opacity-60 outline-1 outline-input outline-dashed',
            zone === 'inside' && 'bg-primary/10 ring-1 ring-primary/40',
          )}
          start={
            page.hasChildren && (
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  tabIndex={-1} // → and ← do this from the keyboard
                  aria-label={t(expanded ? 'sidebar.collapse' : 'sidebar.expand', { title })}
                  className="absolute top-1 left-1 z-10 max-md:top-0.5 max-md:left-0 max-md:size-11"
                >
                  <Icon
                    icon={faChevronRight}
                    className={cn('size-3 transition-transform motion-reduce:transition-none', expanded && 'rotate-90')}
                  />
                </Button>
              </CollapsibleTrigger>
            )
          }
          end={
            isMobile &&
            reordering && (
              <Button
                variant="ghost"
                size="icon-lg"
                className="absolute top-0.5 right-0 size-11 touch-none text-muted-foreground"
                aria-label={t('sidebar.dragHandle', { title })}
                {...listeners}
              >
                <Icon icon={faGripVertical} />
              </Button>
            )
          }
        />
        <CollapsibleContent className="overflow-visible data-[state=closed]:animate-none data-[state=open]:animate-none">
          {expanded && (
            <SidebarMenuSub
              role="group"
              className={cn('mr-0 px-0 pl-px', depth >= MAX_INDENT_DEPTH && 'ml-0 translate-x-0 border-l-0 pl-0')}
            >
              <PageRows parentId={page.id} depth={depth + 1} />
            </SidebarMenuSub>
          )}
        </CollapsibleContent>
        {zone === 'after' && <DropLine className="-bottom-[3px]" />}
      </li>
    </Collapsible>
  );
}

/** The pages inside `parentId`, loaded when first shown. `null` = the root pages. */
export function PageRows({ parentId, depth }: { parentId: string | null; depth: number }) {
  const { t } = useTranslation();
  const { restoreFocus } = useTree();
  const { data, loading, refetch } = useQuery<{ pages: PageRowData[] }>(GET_CHILD_PAGES, {
    variables: { parentId },
    notifyOnNetworkStatusChange: true, // `loading` again on Retry
  });
  const pages = data?.pages;

  useEffect(() => {
    if (pages) restoreFocus(pages);
  }, [pages, restoreFocus]);

  if (!pages && loading) {
    return (parentId ? ROOT_SKELETONS.slice(0, 1) : ROOT_SKELETONS).map((key) => (
      <li key={key} role="none">
        <SidebarMenuSkeleton showIcon />
      </li>
    ));
  }
  if (!pages) {
    return (
      <li role="none" className="flex items-center justify-between gap-2 py-1 pl-2">
        <Text size="xs" variant="muted">
          {t('sidebar.loadError')}
        </Text>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => {
            void refetch().catch(() => undefined);
          }}
        >
          {t('workspace.loadError.retry')}
        </Button>
      </li>
    );
  }
  if (pages.length === 0) {
    return (
      <li role="none">
        <Text size="xs" variant="muted" className="py-1 pl-8">
          {t(parentId ? 'sidebar.noPagesInside' : 'sidebar.noPages')}
        </Text>
      </li>
    );
  }
  return pages.map((page) => <PageRow key={page.id} page={page} depth={depth} />);
}

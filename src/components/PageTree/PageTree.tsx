import { useQuery } from '@apollo/client';
import {
  type CollisionDetection,
  DndContext,
  type DragMoveEvent,
  DragOverlay,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  cn,
  Icon,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from '@vulh/dsys';
import { type FocusEvent, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { PageIcon } from '~/components/PageIcon';
import { GET_CHILD_PAGES, GET_PAGE } from '~/graphql/queries/page';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page, PageRow } from '~/interfaces/page.interface';
import { readChildPages, readPageRow } from '~/services/graphServices';
import { expandPages, useExpandedPages } from '~/utils/expandedPages';
import { getDropZone, getVisibleRows } from '~/utils/pageTree';

import { PageRows } from './PageRows';
import { useSidebarPages } from './SidebarPagesContext';
import { TreeContext } from './TreeContext';
import { usePageDrag } from './usePageDrag';

const MOUSE_DISTANCE = 6;
const TOUCH_DELAY = 300;
const TOUCH_TOLERANCE = 8;
const HOVER_EXPAND_DELAY = 600;
/** Half the space between rows, so the pointer is always over one. */
const ROW_GAP = 2;

/** The row under the pointer, with how far down it the pointer is. */
const findRowUnderPointer: CollisionDetection = ({ droppableContainers, droppableRects, pointerCoordinates }) => {
  if (!pointerCoordinates) return [];
  const { x, y } = pointerCoordinates;
  const over = droppableContainers.find(({ id }) => {
    const rect = droppableRects.get(id);
    return rect && y >= rect.top - ROW_GAP && y < rect.bottom + ROW_GAP && x >= rect.left && x <= rect.right;
  });
  // Rows scrolled out of view still have a place, under the sidebar's header and footer.
  const view = over?.node.current?.closest('[data-sidebar=content]')?.getBoundingClientRect();
  if (view && (y < view.top || y > view.bottom)) return [];
  const rect = over && droppableRects.get(over.id);
  return rect ? [{ id: over.id, data: { droppableContainer: over, value: (y - rect.top) / rect.height } }] : [];
};

const getDropTarget = ({ collisions }: DragMoveEvent) => {
  const over = collisions?.[0];
  return over ? { overId: String(over.id), zone: getDropZone(Number(over.data?.value)) } : null;
};

const silent = { onDragStart: () => '', onDragOver: () => '', onDragEnd: () => '', onDragCancel: () => '' };

/** Opens the way to the open page. */
function useRevealPage(id?: string) {
  const { data } = useQuery<{ page: Page | null }>(GET_PAGE, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'cache-only', // the page itself loads it
  });
  const path = data?.page?.ancestors.map((ancestor) => ancestor.id).join(' ');

  useEffect(() => {
    if (path) expandPages(path.split(' '));
  }, [path]);
}

/** "Private": every page, nested. */
export function PageTree({ onAddPage }: { onAddPage: () => void }) {
  const { t } = useTranslation();
  const { activeId, actions, reordering, onReorderingChange } = useSidebarPages();
  const expanded = useExpandedPages();
  const drag = usePageDrag(actions.moveTo);
  const treeRef = useRef<HTMLUListElement>(null);
  const focusNext = useRef<string>(undefined);
  const [focusedId, setFocusedId] = useState<string>();
  useQuery<{ pages: PageRow[] }>(GET_CHILD_PAGES, { variables: { parentId: null } }); // for `rows` below
  useRevealPage(activeId);

  const rows = getVisibleRows(readChildPages, expanded);
  const isShown = (id?: string) => rows.some((row) => row.id === id);
  const tabStopId = [focusedId, activeId].find(isShown) ?? rows[0]?.id;

  const hoveredId = !drag.byKeyboard && drag.target?.zone === 'inside' ? drag.target.overId : undefined;
  useEffect(() => {
    if (!hoveredId) return undefined;
    const timer = setTimeout(() => {
      if (readPageRow(hoveredId)?.hasChildren) expandPages([hoveredId]);
    }, HOVER_EXPAND_DELAY);
    return () => clearTimeout(timer);
  }, [hoveredId]);

  const restoreFocus = useCallback((pages: PageRow[]) => {
    const id = focusNext.current;
    if (!id || !pages.some((page) => page.id === id)) return;
    focusNext.current = undefined;
    treeRef.current?.querySelector<HTMLElement>(`[data-page-id="${CSS.escape(id)}"]`)?.focus();
  }, []);

  const tree = {
    drag: {
      ...drag,
      drop: () => {
        focusNext.current = drag.page?.id;
        return drag.drop();
      },
    },
    expanded,
    tabStopId,
    restoreFocus,
  };

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DISTANCE } }),
    useSensor(TouchSensor, { activationConstraint: { delay: TOUCH_DELAY, tolerance: TOUCH_TOLERANCE } }),
  );

  const handleFocus = ({ target }: FocusEvent) => {
    const id = target.closest<HTMLElement>('[role=treeitem]')?.dataset.pageId;
    if (id) setFocusedId(id);
  };

  const handleBlur = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (drag.byKeyboard && !currentTarget.contains(relatedTarget)) drag.cancel();
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t('sidebar.private')}</SidebarGroupLabel>
      {reordering ? (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1.5 right-2 max-md:h-9"
          onClick={() => onReorderingChange(false)}
        >
          {t('sidebar.reorderDone')}
        </Button>
      ) : (
        <SidebarGroupAction aria-label={t('sidebar.addPage')} onClick={onAddPage}>
          <Icon icon={faPlus} />
        </SidebarGroupAction>
      )}
      <SidebarGroupContent>
        <DndContext
          id="page-tree"
          sensors={sensors}
          collisionDetection={findRowUnderPointer}
          measuring={{ droppable: { strategy: MeasuringStrategy.Always } }} // rows expand while dragging
          accessibility={{
            announcements: silent, // `drag.announcement` covers the keyboard too
            screenReaderInstructions: { draggable: t('sidebar.dnd.instructions') },
          }}
          onDragStart={({ active }) => {
            const page = readPageRow(String(active.id));
            if (page) drag.lift(page);
          }}
          onDragMove={(event) => drag.dragOver(getDropTarget(event))}
          onDragEnd={() => {
            void drag.drop();
          }}
          onDragCancel={drag.cancel}
        >
          <TreeContext value={tree}>
            <SidebarMenu
              ref={treeRef}
              role="tree"
              aria-label={t('sidebar.private')}
              onFocus={handleFocus}
              onBlur={handleBlur}
            >
              <PageRows parentId={null} depth={0} />
            </SidebarMenu>
          </TreeContext>
          {createPortal(
            <DragOverlay dropAnimation={null}>
              {drag.page && !drag.byKeyboard && (
                <div className={cn('h-full', drag.target ? 'cursor-grabbing' : 'cursor-not-allowed')}>
                  {/* Beside the pointer, so it doesn't cover where the page will land. */}
                  <div className="flex h-8 w-fit max-w-full translate-x-8 translate-y-6 items-center gap-2 rounded-md bg-sidebar px-2 text-sm text-sidebar-foreground shadow-overlay">
                    <PageIcon icon={drag.page.icon} className="size-4" />
                    <span className="truncate">{drag.page.title || t('page.title.untitled')}</span>
                  </div>
                </div>
              )}
            </DragOverlay>,
            document.body,
          )}
        </DndContext>
        <div role="status" className="sr-only">
          {drag.announcement}
        </div>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

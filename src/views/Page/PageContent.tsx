import { cn } from '@vulh/dsys';
import { useEffect, useRef, useState } from 'react';

import { WorkspaceHeader } from '~/components/WorkspaceHeader';
import { useShortcut } from '~/hooks/useShortcut';
import type { Page } from '~/interfaces/page.interface';
import { markPageOpened } from '~/services/graphServices';
import { setLastPageId } from '~/utils/lastPage';

import { usePageActions } from './hooks/usePageActions';
import { usePageSaver } from './hooks/usePageSaver';
import { MovePageDialog } from './MovePageDialog';
import { PageHeader } from './PageHeader';
import { PAGE_SHORTCUTS } from './pageShortcuts';
import { PageTitle } from './PageTitle';
import { PageTop } from './PageTop';
import { TrashBanner } from './TrashBanner';

const TITLE_SAVE_DELAY = 500;

interface PageContentProps {
  page: Page;
  /** Loads the page again after the server said it changed. */
  onReload: () => void;
}

/** One open page. Keyed by page id, so nothing carries over to the next page. */
export function PageContent({ page, onReload }: PageContentProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const { status, save, flush } = usePageSaver(page.id, onReload);
  const actions = usePageActions(page, flush);
  const readOnly = Boolean(page.trashedAt);
  const columnClass = cn('mx-auto w-full px-5 md:px-6', !page.fullWidth && 'max-w-[720px]');

  useEffect(() => {
    if (readOnly) return;
    setLastPageId(page.id);
    markPageOpened(page.id).catch(() => undefined); // only orders the Recent list
  }, [page.id, readOnly]);

  useShortcut(PAGE_SHORTCUTS.copyLink, () => {
    void actions.copyLink();
  });
  useShortcut(PAGE_SHORTCUTS.duplicate, () => {
    if (!readOnly) void actions.duplicate();
  });
  useShortcut(PAGE_SHORTCUTS.moveTo, () => {
    if (!readOnly) setMoveOpen(true);
  });

  return (
    <>
      <WorkspaceHeader>
        <PageHeader
          page={page}
          saveStatus={status}
          readOnly={readOnly}
          onChange={save}
          onRetrySave={flush}
          onCopyLink={actions.copyLink}
          onDuplicate={actions.duplicate}
          onMove={() => setMoveOpen(true)}
          onTrash={actions.trash}
        />
      </WorkspaceHeader>
      {readOnly && (
        <TrashBanner title={page.title} onRestore={actions.restore} onDeleteForever={actions.deleteForever} />
      )}
      <PageTop page={page} readOnly={readOnly} columnClass={columnClass} onIconChange={(icon) => save({ icon })}>
        <PageTitle
          title={page.title}
          readOnly={readOnly}
          onChange={(title) => save({ title }, TITLE_SAVE_DELAY)}
          onBlur={flush}
          onLeave={() => bodyRef.current?.focus()}
        />
      </PageTop>
      {/* The block editor goes here (docs/specs/block-editor.md). Until then it only takes focus from the title. */}
      <div
        ref={bodyRef}
        tabIndex={-1}
        data-testid="page-body"
        className={cn(columnClass, 'flex-1 pb-24 outline-none')}
      />
      <MovePageDialog page={page} open={moveOpen} onOpenChange={setMoveOpen} />
    </>
  );
}

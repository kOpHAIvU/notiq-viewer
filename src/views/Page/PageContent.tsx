import { cn } from '@vulh/dsys';
import { useEffect, useRef, useState } from 'react';

import type { EditorHandle } from '~/components/Editor';
import { MovePageDialog } from '~/components/MovePageDialog';
import { WorkspaceHeader } from '~/components/WorkspaceHeader';
import { PAGE_SHORTCUTS } from '~/constants/pageShortcuts';
import { usePageActions } from '~/hooks/usePageActions';
import { useShortcut } from '~/hooks/useShortcut';
import type { Page } from '~/interfaces/page.interface';
import { markPageOpened } from '~/services/graphServices';
import { setLastPageId } from '~/utils/lastPage';

import { usePageAutosave } from './hooks/usePageAutosave';
import { useFlushOnLeave, usePageSaver } from './hooks/usePageSaver';
import { PageBody } from './PageBody';
import { PageHeader } from './PageHeader';
import type { SaveStatus } from './pageSaver';
import { PageTitle } from './PageTitle';
import { PageTop } from './PageTop';
import { TrashBanner } from './TrashBanner';

const TITLE_SAVE_DELAY = 500;

/** Worst first: the header shows one status for the page's fields and its body. */
const STATUS_ORDER: SaveStatus[] = ['error', 'offline', 'saving', 'saved'];

interface PageContentProps {
  page: Page;
  /** Loads the page again after the server said it changed. */
  onReload: () => void;
}

/** One open page. Keyed by page id, so nothing carries over to the next page. */
export function PageContent({ page, onReload }: PageContentProps) {
  const editorRef = useRef<EditorHandle>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const readOnly = Boolean(page.trashedAt);
  const { save, ...fields } = usePageSaver(page.id, readOnly, onReload);
  const autosave = usePageAutosave(page.id, readOnly, onReload);
  useFlushOnLeave();
  const status = STATUS_ORDER.find((value) => value === fields.status || value === autosave.status) ?? 'saved';
  const flush = async () => {
    await Promise.all([fields.flush(), autosave.flush()]);
  };
  const actions = usePageActions(flush);
  // 56 px at the sides: room for the editor's ＋ and ⠿ beside a block. The text is as wide as in the design.
  const columnClass = cn('mx-auto w-full px-5 md:px-14', !page.fullWidth && 'max-w-[720px] md:max-w-[784px]');

  useEffect(() => {
    if (readOnly) return;
    setLastPageId(page.id);
    markPageOpened(page.id).catch(() => undefined); // only orders the Recent list
  }, [page.id, readOnly]);

  useShortcut(PAGE_SHORTCUTS.copyLink, () => {
    void actions.copyLink(page.id);
  });
  useShortcut(PAGE_SHORTCUTS.duplicate, () => {
    if (!readOnly) void actions.duplicate(page);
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
          onRetrySave={() => {
            void flush();
          }}
          onCopyLink={() => {
            void actions.copyLink(page.id);
          }}
          onDuplicate={() => {
            void actions.duplicate(page);
          }}
          onMove={() => setMoveOpen(true)}
          onTrash={() => {
            void actions.trash(page);
          }}
        />
      </WorkspaceHeader>
      {readOnly && (
        <TrashBanner
          title={page.title}
          onRestore={() => {
            void actions.restore(page, { open: true });
          }}
          onDeleteForever={() => {
            void actions.deleteForever(page.id);
          }}
        />
      )}
      <PageTop page={page} readOnly={readOnly} columnClass={columnClass} onIconChange={(icon) => save({ icon })}>
        <PageTitle
          title={page.title}
          readOnly={readOnly}
          onChange={(title) => save({ title }, TITLE_SAVE_DELAY)}
          onBlur={() => {
            void fields.flush();
          }}
          onLeave={() => editorRef.current?.focusStart()}
        />
      </PageTop>
      <div className={cn(columnClass, 'flex-1')}>
        <PageBody page={page} readOnly={readOnly} autosave={autosave} editorRef={editorRef} />
      </div>
      <MovePageDialog page={page} open={moveOpen} onOpenChange={setMoveOpen} />
    </>
  );
}

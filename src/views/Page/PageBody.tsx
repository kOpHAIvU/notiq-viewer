import { Alert, AlertDescription, AlertTitle } from '@vulh/dsys';
import type { RefObject } from 'react';

import { Editor, type EditorHandle, EditorSkeleton } from '~/components/Editor';
import { LoadErrorAlert } from '~/components/LoadErrorAlert';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page } from '~/interfaces/page.interface';

import { ConflictDialog } from './ConflictDialog';
import type { usePageAutosave } from './hooks/usePageAutosave';

interface PageBodyProps {
  page: Page;
  readOnly: boolean;
  autosave: ReturnType<typeof usePageAutosave>;
  editorRef: RefObject<EditorHandle | null>;
}

/** The editor, once the document is there: an empty one could be saved over the page. */
export function PageBody({ page, readOnly, autosave, editorRef }: PageBodyProps) {
  const { t } = useTranslation();
  const { phase, blocks, revision, problem } = autosave;

  if (phase === 'loading') return <EditorSkeleton />;
  if (phase === 'failed') {
    return (
      <LoadErrorAlert
        title={t('workspace.loadError.title')}
        onRetry={() => {
          void autosave.retryLoad();
        }}
      />
    );
  }

  const getText = () => {
    if (!editorRef.current) throw new Error('The editor is still loading');
    return editorRef.current.toMarkdown();
  };

  return (
    <>
      {problem === 'tooLarge' && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>{t('page.save.tooLargeTitle')}</AlertTitle>
          <AlertDescription>{t('page.save.tooLargeBody')}</AlertDescription>
        </Alert>
      )}
      <Editor
        key={revision}
        handleRef={editorRef}
        pageId={page.id}
        title={page.title}
        readOnly={readOnly}
        initialBlocks={blocks}
        onChange={autosave.change}
      />
      <ConflictDialog open={problem === 'conflict'} getText={getText} onReload={autosave.discard} />
    </>
  );
}

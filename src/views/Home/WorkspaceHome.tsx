import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
  Skeleton,
} from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { LoadErrorAlert } from '~/components/LoadErrorAlert';
import { PageSkeleton } from '~/components/PageSkeleton';
import { WorkspaceHeader } from '~/components/WorkspaceHeader';
import { ROUTERS } from '~/constants/routers';
import { useCreatePage } from '~/hooks/useCreatePage';
import { useTranslation } from '~/hooks/useTranslation';
import { getStartPageId } from '~/utils/startPage';

/** Signed-in `/`: goes to the start page, or offers to create the first one. */
export function WorkspaceHome() {
  const { t } = useTranslation();
  const router = useRouter();
  const { create, creating } = useCreatePage();
  const [state, setState] = useState<'loading' | 'empty' | 'error'>('loading');

  useEffect(() => {
    if (state !== 'loading') return undefined;

    let cancelled = false;
    getStartPageId()
      .then((id) => {
        if (cancelled) return;
        if (id) router.replace(ROUTERS.PAGE(id));
        else setState('empty');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [router, state]);

  if (state === 'empty') {
    return (
      <>
        <WorkspaceHeader />
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon icon={faFileLines} size="lg" />
            </EmptyMedia>
            <EmptyTitle role="heading" aria-level={1}>
              {t('workspace.empty.title')}
            </EmptyTitle>
            <EmptyDescription>{t('workspace.empty.description')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              className="max-md:h-11"
              loading={creating}
              onClick={() => {
                void create();
              }}
            >
              {t('workspace.empty.create')}
            </Button>
          </EmptyContent>
        </Empty>
      </>
    );
  }

  if (state === 'error') {
    return (
      <>
        <WorkspaceHeader />
        <LoadErrorAlert title={t('workspace.loadError.homeTitle')} onRetry={() => setState('loading')} />
      </>
    );
  }

  return (
    <>
      <WorkspaceHeader>
        <Skeleton className="h-4 w-40" />
      </WorkspaceHeader>
      <PageSkeleton />
    </>
  );
}

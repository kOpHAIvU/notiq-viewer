'use client';

import { useQuery } from '@apollo/client';
import { faFileCircleQuestion } from '@fortawesome/free-solid-svg-icons';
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
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LoadErrorAlert } from '~/components/LoadErrorAlert';
import { PageSkeleton } from '~/components/PageSkeleton';
import { WorkspaceHeader } from '~/components/WorkspaceHeader';
import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import { getPageIdFromPath, ROUTERS } from '~/constants/routers';
import { GET_PAGE } from '~/graphql/queries/page';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page } from '~/interfaces/page.interface';
import { isCreatedHere } from '~/services/graphServices';
import { getErrorCode } from '~/utils/graphqlError';

import { PageContent } from './PageContent';

function PageNotFound() {
  const { t } = useTranslation();

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon icon={faFileCircleQuestion} size="lg" />
        </EmptyMedia>
        <EmptyTitle role="heading" aria-level={1}>
          {t('workspace.notFound.title')}
        </EmptyTitle>
        <EmptyDescription>{t('workspace.notFound.description')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" className="max-md:h-11" asChild>
          <Link href={ROUTERS.HOME}>{t('workspace.notFound.back')}</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

const APP_TITLE = 'Notiq';

/** `/p/[pageId]`. Reads the id from the URL rather than `params`, so one static file can serve every page. */
export default function PageView() {
  const { t } = useTranslation();
  const pageId = getPageIdFromPath(usePathname()) ?? '';
  const { data, error, loading, refetch } = useQuery<{ page: Page | null }>(GET_PAGE, {
    variables: { id: pageId },
    fetchPolicy: isCreatedHere(pageId) ? 'cache-first' : 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    errorPolicy: 'all',
    notifyOnNetworkStatusChange: true, // `loading` again on Retry
  });

  const reload = () => {
    refetch().catch(() => undefined); // the result shows up in `error`
  };

  const page = data?.page;
  if (page) {
    return (
      <>
        <title>{`${page.title || t('page.title.untitled')} · ${APP_TITLE}`}</title>
        <PageContent key={pageId} page={page} onReload={reload} />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <title>{APP_TITLE}</title>
        <WorkspaceHeader>
          <Skeleton className="h-4 w-40" />
        </WorkspaceHeader>
        <PageSkeleton />
      </>
    );
  }

  const failed = error && getErrorCode(error) !== PAGE_ERROR_CODE.PAGE_NOT_FOUND;
  return (
    <>
      <title>{APP_TITLE}</title>
      <WorkspaceHeader />
      {failed ? <LoadErrorAlert title={t('workspace.loadError.title')} onRetry={reload} /> : <PageNotFound />}
    </>
  );
}

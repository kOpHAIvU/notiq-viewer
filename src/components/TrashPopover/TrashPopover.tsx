import { useQuery } from '@apollo/client';
import { faTrashCan } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Icon,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SidebarMenuButton,
  Spinner,
  Text,
  useSidebar,
} from '@vulh/dsys';
import Link from 'next/link';
import { useState } from 'react';

import { DeleteForeverDialog } from '~/components/DeleteForeverDialog';
import { ROUTERS } from '~/constants/routers';
import { GET_TRASHED_PAGES } from '~/graphql/queries/page';
import { useFormatDate } from '~/hooks/useFormatDate';
import { usePageActions } from '~/hooks/usePageActions';
import { useTranslation } from '~/hooks/useTranslation';
import type { TrashedPage } from '~/interfaces/page.interface';
import { findMatch } from '~/utils/text';

function TrashedItem({ page }: { page: TrashedPage }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const { restore, deleteForever } = usePageActions();
  const title = page.title || t('page.title.untitled');
  const parent = page.ancestors.at(-1);

  return (
    <Item size="sm" role="listitem" className="flex-nowrap px-2 py-2">
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">
          <Link href={ROUTERS.PAGE(page.id)} className="truncate hover:underline">
            {title}
          </Link>
        </ItemTitle>
        <ItemDescription className="truncate text-xs">
          {t('trash.where', {
            parent: parent ? parent.title || t('page.title.untitled') : t('sidebar.private'),
            when: page.trashedAt && formatDate(page.trashedAt),
          })}
        </ItemDescription>
      </ItemContent>
      <ItemActions className="gap-1">
        <Button
          variant="outline"
          size="xs"
          className="max-md:h-11"
          aria-label={t('trash.restoreLabel', { title })}
          onClick={() => {
            void restore(page);
          }}
        >
          {t('trash.restore')}
        </Button>
        <DeleteForeverDialog
          title={page.title}
          onConfirm={() => {
            void deleteForever(page.id);
          }}
        >
          <Button
            variant="outline"
            size="xs"
            className="text-destructive max-md:h-11"
            aria-label={t('trash.deleteLabel', { title })}
          >
            {t('trash.delete')}
          </Button>
        </DeleteForeverDialog>
      </ItemActions>
    </Item>
  );
}

function TrashList({ filter }: { filter: string }) {
  const { t } = useTranslation();
  const { data, loading, refetch } = useQuery<{ trashedPages: TrashedPage[] }>(GET_TRASHED_PAGES, {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true, // `loading` again on Retry
  });

  if (!data) {
    return loading ? (
      <div className="flex justify-center py-6">
        <Spinner label={t('trash.loading')} />
      </div>
    ) : (
      <div className="flex items-center justify-between gap-2 px-2 py-4">
        <Text variant="muted">{t('trash.loadError')}</Text>
        <Button
          variant="outline"
          size="xs"
          onClick={() => {
            void refetch().catch(() => undefined);
          }}
        >
          {t('workspace.loadError.retry')}
        </Button>
      </div>
    );
  }

  const shown = filter.trim() ? data.trashedPages.filter(({ title }) => findMatch(title, filter)) : data.trashedPages;
  if (shown.length === 0) {
    return (
      <Empty className="p-6 md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon icon={faTrashCan} />
          </EmptyMedia>
          <EmptyDescription>{t(data.trashedPages.length > 0 ? 'page.move.noResults' : 'trash.empty')}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ItemGroup className="max-h-80 overflow-y-auto">
      {shown.map((page) => (
        <TrashedItem key={page.id} page={page} />
      ))}
    </ItemGroup>
  );
}

/** Trash in the sidebar's footer. */
export function TrashPopover() {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();
  const [filter, setFilter] = useState('');

  return (
    <Popover onOpenChange={() => setFilter('')}>
      <PopoverTrigger asChild>
        <SidebarMenuButton size={isMobile ? 'lg' : 'default'}>
          <Icon icon={faTrashCan} />
          <span>{t('sidebar.trash')}</span>
        </SidebarMenuButton>
      </PopoverTrigger>
      <PopoverContent
        side={isMobile ? 'top' : 'right'}
        align="end"
        collisionPadding={8}
        className="w-96 max-w-[calc(100vw-1rem)] p-2"
      >
        <Input
          value={filter}
          placeholder={t('trash.search')}
          aria-label={t('trash.search')}
          className="mb-2"
          onChange={(event) => setFilter(event.target.value)}
        />
        <TrashList filter={filter} />
        <Text size="xs" variant="muted" className="mt-2 border-t px-2 pt-2">
          {t('trash.retention')}
        </Text>
      </PopoverContent>
    </Popover>
  );
}

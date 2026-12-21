import { useQuery } from '@apollo/client';
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu } from '@vulh/dsys';

import { GET_FAVORITE_PAGES } from '~/graphql/queries/page';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow } from '~/interfaces/page.interface';

import { PageLink, useRowState } from './PageLink';

function FavoriteRow({ page }: { page: PageRow }) {
  const state = useRowState();
  return (
    <li>
      <PageLink page={page} state={state} />
    </li>
  );
}

/** The starred pages; nothing at all when there are none. */
export function FavoritePages() {
  const { t } = useTranslation();
  const { data } = useQuery<{ favorites: PageRow[] }>(GET_FAVORITE_PAGES);
  if (!data?.favorites.length) return null;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t('sidebar.favorites')}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu aria-label={t('sidebar.favorites')}>
          {data.favorites.map((page) => (
            <FavoriteRow key={page.id} page={page} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

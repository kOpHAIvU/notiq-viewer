import { useQuery } from '@apollo/client';
import { faLock } from '@fortawesome/free-solid-svg-icons';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Icon,
  Text,
  toast,
} from '@vulh/dsys';
import { useEffect, useState } from 'react';

import { PageIcon } from '~/components/PageIcon';
import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import { GET_RECENT_PAGES, SEARCH_PAGES } from '~/graphql/queries/page';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page } from '~/interfaces/page.interface';
import { movePage } from '~/services/graphServices';
import { getErrorCode } from '~/utils/graphqlError';

const SEARCH_DELAY = 150;
const TOP_LEVEL = 'top-level';

type Destination = Pick<Page, 'id' | 'title' | 'icon' | 'ancestors'>;

interface DestinationsProps {
  page: Page;
  onMove: (parentId: string | null) => void;
  /** Called with the option Enter should pick when the list changes. */
  onHighlight: (value: string) => void;
}

/** Recent pages, or the ones matching what's typed. A page can't go into itself or a page under it. */
function Destinations({ page, onMove, onHighlight }: DestinationsProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [text]);

  const recent = useQuery<{ recentPages: Destination[] }>(GET_RECENT_PAGES, {
    skip: Boolean(query),
    fetchPolicy: 'cache-and-network',
  });
  const search = useQuery<{ searchPages: Destination[] }>(SEARCH_PAGES, {
    variables: { query },
    skip: !query,
    fetchPolicy: 'cache-and-network',
  });

  const { loading, error } = query ? search : recent;
  const found = (query ? search.data?.searchPages : recent.data?.recentPages) ?? [];
  const destinations = found.filter(
    ({ id, ancestors }) => id !== page.id && !ancestors.some((ancestor) => ancestor.id === page.id),
  );
  const showTopLevel = !query && Boolean(page.parentId);
  const firstOption = showTopLevel ? TOP_LEVEL : destinations[0]?.id;

  // The command list highlights its first option when the text changes, which is before the results arrive.
  useEffect(() => {
    if (firstOption) onHighlight(firstOption);
  }, [firstOption, onHighlight, query]);

  return (
    <>
      <CommandInput value={text} onValueChange={setText} placeholder={t('page.move.placeholder')} />
      <CommandList>
        {!loading && <CommandEmpty>{t(error ? 'workspace.loadError.homeTitle' : 'page.move.noResults')}</CommandEmpty>}
        {showTopLevel && (
          <CommandGroup>
            <CommandItem value={TOP_LEVEL} onSelect={() => onMove(null)}>
              <Icon icon={faLock} className="text-muted-foreground" />
              {t('page.move.topLevel')}
            </CommandItem>
          </CommandGroup>
        )}
        {destinations.length > 0 && (
          <CommandGroup heading={t('page.move.pages')}>
            {destinations.map(({ id, title, icon, ancestors }) => (
              <CommandItem key={id} value={id} onSelect={() => onMove(id)}>
                <PageIcon icon={icon} className="text-muted-foreground" />
                <div className="min-w-0">
                  <Text className="truncate">{title || t('page.title.untitled')}</Text>
                  {ancestors.length > 0 && (
                    <Text size="xs" variant="muted" className="truncate">
                      {ancestors.map((ancestor) => ancestor.title || t('page.title.untitled')).join(' / ')}
                    </Text>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </>
  );
}

interface MovePageDialogProps {
  page: Page;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MovePageDialog({ page, open, onOpenChange }: MovePageDialogProps) {
  const { t } = useTranslation();
  const [highlighted, setHighlighted] = useState('');

  const move = async (parentId: string | null) => {
    onOpenChange(false);
    try {
      await movePage(page.id, parentId);
      toast.success(t('page.move.moved'));
    } catch (error) {
      const invalid = getErrorCode(error) === PAGE_ERROR_CODE.INVALID_MOVE;
      toast.error(t(invalid ? 'page.move.invalid' : 'page.move.error'));
    }
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('page.move.title')}
      description={t('page.move.description')}
      showCloseButton={false}
      commandProps={{ shouldFilter: false, value: highlighted, onValueChange: setHighlighted }}
    >
      <Destinations
        page={page}
        onHighlight={setHighlighted}
        onMove={(parentId) => {
          void move(parentId);
        }}
      />
    </CommandDialog>
  );
}

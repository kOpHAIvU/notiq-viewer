import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Spinner,
  Text,
} from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useState } from 'react';

import { PageIcon } from '~/components/PageIcon';
import { ROUTERS } from '~/constants/routers';
import { useFormatDate } from '~/hooks/useFormatDate';
import { usePageSearch } from '~/hooks/usePageSearch';
import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageHit } from '~/interfaces/page.interface';
import { findMatch } from '~/utils/text';

function MatchedTitle({ title, query }: { title: string; query: string }) {
  const match = findMatch(title, query);
  if (!match) return title;
  const [start, end] = match;
  return (
    <>
      {title.slice(0, start)}
      <mark className="bg-transparent font-semibold text-foreground">{title.slice(start, end)}</mark>
      {title.slice(end)}
    </>
  );
}

function Hit({ hit, query, onOpen }: { hit: PageHit; query: string; onOpen: () => void }) {
  const { t } = useTranslation();
  const formatDate = useFormatDate();
  const path = hit.ancestors.map(({ title }) => title || t('page.title.untitled')).join(' / ');

  return (
    <CommandItem value={hit.id} className="group/hit" onSelect={onOpen}>
      <PageIcon icon={hit.icon} className="text-muted-foreground" />
      <div className="min-w-0">
        <Text size="sm" className="truncate">
          <MatchedTitle title={hit.title || t('page.title.untitled')} query={query} />
        </Text>
        <Text size="xs" variant="muted" className="truncate">
          {path || t('sidebar.private')} · {t('search.edited', { when: formatDate(hit.updatedAt) })}
        </Text>
      </div>
      <CommandShortcut aria-hidden className="opacity-0 group-data-[selected=true]/hit:opacity-100">
        ↵
      </CommandShortcut>
    </CommandItem>
  );
}

function NoResults({ query, onCreate }: { query: string; onCreate: () => void }) {
  const { t } = useTranslation();

  return (
    <Empty className="p-4 md:p-4">
      <EmptyHeader>
        <EmptyTitle className="wrap-anywhere">{t('search.noResults', { query })}</EmptyTitle>
        <EmptyDescription>{t('search.noResultsHint')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          variant="outline"
          size="sm"
          className="max-w-full"
          onClick={onCreate}
          // The command list handles Enter itself, which would keep it from the button.
          onKeyDown={(event) => event.stopPropagation()}
        >
          <span className="truncate">{t('search.create', { query })}</span>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function KeyHints() {
  const { t } = useTranslation();
  const hints = [
    ['↑↓', 'search.move'],
    ['↵', 'search.open'],
    [getShortcutLabel({ code: '↵' }), 'search.newTab'],
    ['Esc', 'search.close'],
  ];

  return (
    <div aria-hidden className="flex flex-wrap gap-x-4 gap-y-1 border-t px-3 py-2 max-md:hidden">
      {hints.map(([keys, label]) => (
        <Text key={label} size="xs" variant="muted">
          {keys} {t(label)}
        </Text>
      ))}
    </div>
  );
}

interface ResultsProps {
  onOpen: (id: string) => void;
  onCreate: (title: string) => void;
  /** Called with the option Enter should pick when the list changes. */
  onHighlight: (id: string) => void;
}

function Results({ onOpen, onCreate, onHighlight }: ResultsProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const { query, hits, loading, error } = usePageSearch(text);
  const firstId = hits[0]?.id;

  // The command list highlights its first option when the text changes, which is before the results arrive.
  useEffect(() => {
    if (firstId) onHighlight(firstId);
  }, [firstId, onHighlight, query]);

  const renderEmpty = () => {
    if (error) return t('search.error');
    return query ? <NoResults query={query} onCreate={() => onCreate(query)} /> : t('search.noRecent');
  };

  return (
    <>
      <div className="relative">
        <CommandInput value={text} onValueChange={setText} placeholder={t('search.placeholder')} className="pr-8" />
        {loading && (
          <div className="absolute inset-y-0 right-4 flex items-center">
            <Spinner label={t('search.loading')} />
          </div>
        )}
      </div>
      <CommandList>
        {!loading && <CommandEmpty>{renderEmpty()}</CommandEmpty>}
        {hits.length > 0 && (
          <CommandGroup heading={t(query ? 'search.pages' : 'search.recent')}>
            {hits.map((hit) => (
              <Hit key={hit.id} hit={hit} query={query} onOpen={() => onOpen(hit.id)} />
            ))}
          </CommandGroup>
        )}
      </CommandList>
      <KeyHints />
    </>
  );
}

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (title: string) => void;
}

/** Finds a page by title. */
export function SearchDialog({ open, onOpenChange, onCreate }: SearchDialogProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [highlighted, setHighlighted] = useState('');

  const openInNewTab = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || !highlighted) return;
    event.preventDefault();
    window.open(ROUTERS.PAGE(highlighted), '_blank', 'noopener');
    onOpenChange(false);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('search.title')}
      description={t('search.description')}
      showCloseButton={false}
      className="sm:max-w-xl"
      commandProps={{
        shouldFilter: false,
        value: highlighted,
        onValueChange: setHighlighted,
        onKeyDown: openInNewTab,
      }}
    >
      <Results
        onHighlight={setHighlighted}
        onOpen={(id) => {
          onOpenChange(false);
          router.push(ROUTERS.PAGE(id));
        }}
        onCreate={(title) => {
          onOpenChange(false);
          onCreate(title);
        }}
      />
    </CommandDialog>
  );
}

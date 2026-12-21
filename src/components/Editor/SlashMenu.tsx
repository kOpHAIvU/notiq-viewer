import type { SuggestionMenuProps } from '@blocknote/react';
import { cn, Icon, Kbd, KbdGroup, Text } from '@vulh/dsys';
import { useEffect, useRef } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

import type { BlockChoice } from './blocks';

interface SlashItemProps {
  index: number;
  choice: BlockChoice;
  selected: boolean;
  onSelect: () => void;
}

function SlashItem({ index, choice, selected, onSelect }: SlashItemProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  return (
    // The keyboard stays in the editor, which points at the selected option with `aria-activedescendant`.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <div
      ref={ref}
      id={`bn-suggestion-menu-item-${index}`}
      role="option"
      tabIndex={-1}
      aria-selected={selected}
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-md p-1.5 hover:bg-accent/60',
        selected && 'bg-accent hover:bg-accent',
      )}
      onClick={onSelect}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-background">
        <Icon icon={choice.icon} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <Text size="sm">{t(`editor.slash.${choice.key}`)}</Text>
        <Text size="xs" variant="muted" className="truncate">
          {t(`editor.slash.${choice.key}Hint`)}
        </Text>
      </span>
      {choice.markdown && <Kbd>{choice.markdown}</Kbd>}
    </div>
  );
}

/** BlockNote owns the query, the selection and the keys; the ids are the ones it points `aria-controls` at. */
export function SlashMenu({ items, selectedIndex, onItemClick }: SuggestionMenuProps<BlockChoice>) {
  const { t } = useTranslation();
  const groups = [...new Set(items.map(({ group }) => group))];

  return (
    <div className="flex max-h-[min(360px,50vh)] w-80 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-[var(--overlay-shadow)]">
      <div
        id="bn-suggestion-menu"
        role="listbox"
        aria-label={t('editor.slash.label')}
        className="min-h-0 flex-1 overflow-y-auto p-1"
      >
        {groups.map((group) => (
          <div key={group} role="group" aria-label={t(`editor.slash.groups.${group}`)}>
            <Text size="xs" variant="muted" aria-hidden className="px-2 py-1.5 font-medium">
              {t(`editor.slash.groups.${group}`)}
            </Text>
            {items.map(
              (choice, index) =>
                choice.group === group && (
                  <SlashItem
                    key={choice.key}
                    index={index}
                    choice={choice}
                    selected={index === selectedIndex}
                    onSelect={() => onItemClick?.(choice)}
                  />
                ),
            )}
          </div>
        ))}
        {items.length === 0 && (
          <Text size="sm" variant="muted" className="px-2 py-4 text-center">
            {t('editor.slash.noMatch')}
          </Text>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
        <Text size="xs" variant="muted">
          {t('editor.slash.filterHint')}
        </Text>
        <KbdGroup aria-hidden>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          <Kbd>↵</Kbd>
          <Kbd>esc</Kbd>
        </KbdGroup>
      </div>
    </div>
  );
}

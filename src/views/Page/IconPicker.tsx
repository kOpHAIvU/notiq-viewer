import {
  Button,
  FilePicker,
  FilePickerDropzone,
  Icon,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from '@vulh/dsys';
import { type ReactNode, useState } from 'react';

import { PAGE_ICONS } from '~/constants/pageIcons';
import { IMAGE_ACCEPT, IMAGE_MAX_BYTES } from '~/constants/upload';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageIconValue } from '~/interfaces/page.interface';
import { normalizeText } from '~/utils/text';

import { useImageUpload } from './hooks/useImageUpload';

const NO_FILES: File[] = [];

interface IconsTabProps {
  selected?: string;
  onSelect: (iconName: string) => void;
}

function IconsTab({ selected, onSelect }: IconsTabProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const search = normalizeText(query.trim());
  const icons = PAGE_ICONS.map((icon) => ({ icon, name: t(`page.icon.names.${icon.iconName}`) })).filter(
    // `iconName` too, so the English names work in every language.
    ({ icon, name }) => normalizeText(name).includes(search) || icon.iconName.includes(search),
  );

  return (
    <>
      <Input
        type="search"
        value={query}
        placeholder={t('page.icon.search')}
        aria-label={t('page.icon.search')}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <div className="mt-2 grid h-56 auto-rows-min grid-cols-8 gap-1 overflow-y-auto p-1">
        {icons.map(({ icon, name }) => (
          <Button
            key={icon.iconName}
            variant="ghost"
            size="icon"
            title={name}
            aria-label={name}
            aria-pressed={icon.iconName === selected}
            className="aria-pressed:bg-accent"
            onClick={() => onSelect(icon.iconName)}
          >
            <Icon icon={icon} />
          </Button>
        ))}
        {icons.length === 0 && (
          <Text variant="muted" className="col-span-8 py-6 text-center">
            {t('page.icon.noResults')}
          </Text>
        )}
      </div>
    </>
  );
}

interface IconPickerProps {
  pageId: string;
  icon: PageIconValue | null;
  onChange: (icon: PageIconValue | null) => void;
  /** The button that opens the picker. */
  children: ReactNode;
}

export function IconPicker({ pageId, icon, onChange, children }: IconPickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const pick = (next: PageIconValue | null) => {
    setOpen(false);
    onChange(next);
  };
  const { upload, start, reject } = useImageUpload(pageId, 'ICON', (value) => pick({ type: 'ASSET', value }));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-80" aria-label={t('page.icon.change')}>
        <Tabs defaultValue="icons">
          <div className="flex items-center justify-between border-b">
            <TabsList className="border-b-0">
              <TabsTrigger value="icons">{t('page.icon.icons')}</TabsTrigger>
              <TabsTrigger value="upload">{t('page.icon.upload')}</TabsTrigger>
            </TabsList>
            {icon && (
              <Button variant="ghost" size="sm" onClick={() => pick(null)}>
                {t('page.icon.remove')}
              </Button>
            )}
          </div>
          <TabsContent value="icons">
            <IconsTab
              selected={icon?.type === 'FA' ? icon.value : undefined}
              onSelect={(value) => pick({ type: 'FA', value })}
            />
          </TabsContent>
          <TabsContent value="upload">
            <FilePicker
              value={NO_FILES}
              accept={IMAGE_ACCEPT}
              maxSize={IMAGE_MAX_BYTES}
              disabled={Boolean(upload)}
              onValueChange={([file]) => {
                void start(file);
              }}
              onReject={reject}
            >
              <FilePickerDropzone title={t('page.icon.dropHint')} description={t('page.icon.limits')} />
              {upload && <Progress value={upload.progress} aria-label={t('page.icon.uploading')} />}
            </FilePicker>
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

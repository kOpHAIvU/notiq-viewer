import { faFaceSmile, faImage } from '@fortawesome/free-solid-svg-icons';
import { Button, type ButtonProps, cn, FilePicker, Icon, Progress, toast, useFilePicker } from '@vulh/dsys';
import Image from 'next/image';
import type { ReactNode } from 'react';

import { PageIcon } from '~/components/PageIcon';
import { IMAGE_ACCEPT, IMAGE_MAX_BYTES } from '~/constants/upload';
import { useTranslation } from '~/hooks/useTranslation';
import type { Page, PageIconValue } from '~/interfaces/page.interface';
import { setPageCover } from '~/services/graphServices';

import { useImageUpload } from './hooks/useImageUpload';
import { IconPicker } from './IconPicker';

/** Hidden until hovered or focused. Touch screens can't hover, so there they always show. */
const REVEAL_CLASS =
  'opacity-0 group-hover/top:opacity-100 focus-within:opacity-100 has-data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100';

const NO_FILES: File[] = [];

/** Opens the file dialog of the surrounding FilePicker. */
function ChooseCoverButton(props: Omit<ButtonProps, 'onClick'>) {
  const { openDialog } = useFilePicker();
  return <Button onClick={openDialog} {...props} />;
}

interface PageTopProps {
  page: Page;
  readOnly: boolean;
  /** Width and padding of the page column, shared with the body. */
  columnClass: string;
  onIconChange: (icon: PageIconValue | null) => void;
  /** The title. */
  children: ReactNode;
}

/** Cover, icon and title. */
export function PageTop({ page, readOnly, columnClass, onIconChange, children }: PageTopProps) {
  const { t } = useTranslation();
  const { upload, start, reject } = useImageUpload(page.id, 'COVER', (assetId) => setPageCover(page.id, assetId));
  const coverUrl = upload?.previewUrl ?? page.coverUrl;
  const canAdd = !readOnly && (!page.icon || !coverUrl);

  const removeCover = () => {
    setPageCover(page.id, null).catch(() => toast.error(t('page.save.error')));
  };

  return (
    <FilePicker
      value={NO_FILES}
      accept={IMAGE_ACCEPT}
      maxSize={IMAGE_MAX_BYTES}
      disabled={readOnly || Boolean(upload)}
      onValueChange={([file]) => {
        void start(file);
      }}
      onReject={reject}
      className="group/top gap-0"
    >
      {coverUrl && (
        <div className="relative h-24 bg-muted md:h-[150px]">
          <Image src={coverUrl} alt="" fill unoptimized className={cn('object-cover', upload && 'opacity-50')} />
          {upload && (
            <div className="absolute inset-x-0 bottom-0 bg-background/90 px-5 py-3 md:px-6">
              <Progress value={upload.progress} aria-label={t('page.cover.uploading')} />
            </div>
          )}
          {!upload && !readOnly && (
            <div className={cn('absolute right-5 bottom-3 flex gap-1 md:right-6', REVEAL_CLASS)}>
              <ChooseCoverButton variant="secondary" size="xs" className="max-md:h-11 max-md:px-3">
                {t('page.cover.change')}
              </ChooseCoverButton>
              <Button variant="secondary" size="xs" className="max-md:h-11 max-md:px-3" onClick={removeCover}>
                {t('page.cover.remove')}
              </Button>
            </div>
          )}
        </div>
      )}
      <div className={columnClass}>
        {page.icon && (
          <IconPicker pageId={page.id} icon={page.icon} onChange={onIconChange}>
            <button
              type="button"
              disabled={readOnly}
              aria-label={t('page.icon.change')}
              className={cn(
                'relative flex size-[72px] items-center justify-center overflow-hidden rounded-lg border bg-background outline-none enabled:cursor-pointer enabled:hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                coverUrl ? '-mt-9' : 'mt-12',
              )}
            >
              <PageIcon icon={page.icon} className={page.icon.type === 'ASSET' ? 'size-full' : 'size-9'} />
            </button>
          </IconPicker>
        )}
        {canAdd ? (
          <div className={cn('flex gap-1 pb-1', page.icon ? 'pt-2' : 'pt-6', REVEAL_CLASS)}>
            {!page.icon && (
              <IconPicker pageId={page.id} icon={null} onChange={onIconChange}>
                <Button variant="ghost" size="sm" className="text-muted-foreground max-md:h-11">
                  <Icon icon={faFaceSmile} />
                  {t('page.title.addIcon')}
                </Button>
              </IconPicker>
            )}
            {!coverUrl && (
              <ChooseCoverButton variant="ghost" size="sm" className="text-muted-foreground max-md:h-11">
                <Icon icon={faImage} />
                {t('page.title.addCover')}
              </ChooseCoverButton>
            )}
          </div>
        ) : (
          <div className={page.icon ? 'h-4' : 'h-14'} />
        )}
        {children}
      </div>
    </FilePicker>
  );
}

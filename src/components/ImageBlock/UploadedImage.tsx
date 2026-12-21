import { faImage } from '@fortawesome/free-solid-svg-icons';
import { Button, cn, Icon, Input, Skeleton, Text, toast } from '@vulh/dsys';
import Image from 'next/image';
import { useRef, useState } from 'react';

import { useImageUrl } from '~/hooks/useImageUrl';
import { useTranslation } from '~/hooks/useTranslation';

import { downloadImage } from './downloadImage';
import { ImagePicker } from './ImagePicker';
import type { ImageProps } from './imageProps';
import { ResizeHandle } from './ResizeHandle';

const TOOL_CLASS = 'max-md:h-11 max-md:px-3';

/** Used until an image without stored dimensions has loaded. */
const DEFAULT_RATIO = 16 / 9;

interface PictureProps {
  image: ImageProps;
  picture: ReturnType<typeof useImageUrl>;
  selected: boolean;
  /** Fill the figure instead of keeping the image's own size. */
  fill: boolean;
}

function Picture({ image: { width, height, caption }, picture, selected, fill }: PictureProps) {
  const { t } = useTranslation();
  const ringClass = selected && 'ring-2 ring-primary';

  if (picture.status === 'loading') {
    return (
      <Skeleton
        data-testid="image-skeleton"
        className={cn('max-w-full rounded-sm', ringClass)}
        style={{
          width: fill || !width ? '100%' : width,
          aspectRatio: width && height ? width / height : DEFAULT_RATIO,
        }}
      />
    );
  }
  if (picture.status === 'unavailable') {
    return (
      <div className={cn('flex min-h-[120px] items-center justify-center gap-2.5 rounded-sm bg-muted px-4', ringClass)}>
        <Icon icon={faImage} className="text-muted-foreground" />
        <Text variant="muted">{t('editor.upload.unavailable')}</Text>
      </div>
    );
  }
  return (
    <Image
      src={picture.src}
      alt={caption}
      width={width ?? 0}
      height={height ?? 0}
      unoptimized
      className={cn(
        'mx-auto h-auto max-w-full rounded-sm',
        fill && 'w-full',
        !fill && !width && 'w-auto', // size unknown: whatever the file turns out to be
        ringClass,
      )}
      onError={picture.markBroken}
    />
  );
}

interface UploadedImageProps {
  image: ImageProps;
  selected: boolean;
  readOnly: boolean;
  onChange: (changes: Partial<ImageProps>) => void;
  /** Replaces the image. */
  onFile: (file: File) => void;
  onEmbed: (url: string) => void;
  onDelete: () => void;
}

export function UploadedImage({ image, selected, readOnly, onChange, onFile, onEmbed, onDelete }: UploadedImageProps) {
  const { t } = useTranslation();
  const picture = useImageUrl(image.url);
  const figureRef = useRef<HTMLElement>(null);
  const captionRef = useRef<HTMLInputElement>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const width = dragWidth ?? image.previewWidth;
  // Nothing inside has a width of its own then.
  const fillsColumn = picture.status === 'unavailable' || (picture.status === 'loading' && !image.width);
  const resize = (previewWidth: number) => onChange({ previewWidth });

  const download = () => {
    downloadImage(image.url, image.name).catch(() => toast.error(t('editor.upload.downloadError')));
  };

  return (
    <figure
      ref={figureRef}
      className={cn('group/img relative mx-auto max-w-full min-w-24', !width && (fillsColumn ? 'w-full' : 'w-fit'))}
      style={{ width }}
    >
      <div className="relative">
        <Picture image={image} picture={picture} selected={selected} fill={Boolean(width)} />
        {!readOnly && picture.status === 'ready' && (
          <>
            <ResizeHandle side="left" targetRef={figureRef} onDrag={setDragWidth} onResize={resize} />
            <ResizeHandle side="right" targetRef={figureRef} onDrag={setDragWidth} onResize={resize} />
          </>
        )}
      </div>
      {!readOnly && (
        <div className="absolute top-2 right-2 flex gap-0.5 rounded-md bg-popover p-0.5 opacity-0 shadow-overlay group-hover/img:opacity-100 focus-within:opacity-100 has-data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100">
          <ImagePicker onFile={onFile} onEmbed={onEmbed}>
            <Button variant="ghost" size="xs" className={TOOL_CLASS}>
              {t('editor.upload.replace')}
            </Button>
          </ImagePicker>
          <Button variant="ghost" size="xs" className={TOOL_CLASS} onClick={() => captionRef.current?.focus()}>
            {t('editor.upload.caption')}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            className={TOOL_CLASS}
            disabled={picture.status !== 'ready'}
            onClick={download}
          >
            {t('editor.upload.download')}
          </Button>
          <Button variant="ghost" size="xs" className={cn(TOOL_CLASS, 'text-destructive')} onClick={onDelete}>
            {t('editor.upload.delete')}
          </Button>
        </div>
      )}
      {!readOnly && (
        <figcaption>
          <Input
            ref={captionRef}
            value={image.caption}
            placeholder={t('editor.upload.captionPlaceholder')}
            aria-label={t('editor.upload.caption')}
            className="border-transparent bg-transparent px-1 text-muted-foreground"
            onChange={(event) => onChange({ caption: event.currentTarget.value })}
          />
        </figcaption>
      )}
      {readOnly && image.caption && (
        <figcaption className="px-1 py-1">
          <Text size="sm" variant="muted">
            {image.caption}
          </Text>
        </figcaption>
      )}
    </figure>
  );
}

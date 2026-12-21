import { faImage } from '@fortawesome/free-solid-svg-icons';
import { Icon } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

import { clearBlockUpload, uploadBlockImage, useBlockUpload } from './blockUploads';
import { FailedImage } from './FailedImage';
import { ImagePicker } from './ImagePicker';
import type { ImageProps } from './imageProps';
import { UploadedImage } from './UploadedImage';
import { UploadingImage } from './UploadingImage';

export interface ImageBlockProps {
  blockId: string;
  pageId: string;
  image: ImageProps;
  selected?: boolean;
  readOnly?: boolean;
  onChange: (changes: Partial<ImageProps>) => void;
  /** Removes the block from the page. The uploaded image stays, so undo works. */
  onRemove: () => void;
}

const getLinkName = (url: string) => new URL(url).pathname.split('/').pop() ?? '';

/** An image in a page: empty, uploading, uploaded or failed (docs/design/image-upload.md). */
export function ImageBlock({
  blockId,
  pageId,
  image,
  selected = false,
  readOnly = false,
  onChange,
  onRemove,
}: ImageBlockProps) {
  const { t } = useTranslation();
  const upload = useBlockUpload(blockId);

  const start = (file: File) => {
    void uploadBlockImage({ blockId, pageId, file }).then((uploaded) => {
      if (uploaded) onChange(uploaded);
    });
  };
  const embed = (url: string) => {
    clearBlockUpload(blockId);
    onChange({ url, name: getLinkName(url), width: undefined, height: undefined });
  };
  const remove = () => {
    clearBlockUpload(blockId);
    onRemove();
  };

  const renderState = () => {
    if (upload?.status === 'uploading') {
      return (
        <UploadingImage
          file={upload.file}
          previewUrl={upload.previewUrl}
          progress={upload.progress}
          onCancel={() => clearBlockUpload(blockId)}
        />
      );
    }
    if (upload?.status === 'failed') {
      return (
        <FailedImage
          file={upload.file}
          failure={upload.failure}
          onFile={start}
          // A failed Replace still has the image it was meant to replace.
          onRemove={image.url ? () => clearBlockUpload(blockId) : remove}
        />
      );
    }
    if (image.url) {
      return (
        <UploadedImage
          image={image}
          selected={selected}
          readOnly={readOnly}
          onChange={onChange}
          onFile={start}
          onEmbed={embed}
          onDelete={remove}
        />
      );
    }
    if (readOnly) return null;
    return (
      <ImagePicker onFile={start} onEmbed={embed}>
        <button
          type="button"
          className="flex h-12 w-full cursor-pointer items-center gap-2.5 rounded-md bg-muted px-3.5 text-sm text-muted-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Icon icon={faImage} />
          {t('editor.upload.add')}
        </button>
      </ImagePicker>
    );
  };

  return (
    <div>
      {renderState()}
      <span role="status" className="sr-only">
        {upload?.status === 'uploaded' && t('editor.upload.uploaded')}
      </span>
    </div>
  );
}

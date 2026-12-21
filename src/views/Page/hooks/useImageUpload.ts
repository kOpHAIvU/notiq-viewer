import { toast } from '@vulh/dsys';
import { useEffect, useState } from 'react';

import { RETRYABLE_REASONS } from '~/constants/uploadErrors';
import { useTranslation } from '~/hooks/useTranslation';
import { useUploadMessage } from '~/hooks/useUploadMessage';
import { uploadImage } from '~/services/uploadImage';
import { getUploadFailure, validateImage } from '~/utils/uploadFailure';

interface Upload {
  file: File;
  previewUrl: string;
  progress: number;
  cancel: () => void;
}

/**
 * Uploads the page's cover or icon and hands its asset id to `onUploaded`. `upload` is null when nothing is running.
 * Failures show as a toast. Image blocks have their own uploads (components/ImageBlock).
 */
export function useImageUpload(
  pageId: string,
  purpose: 'COVER' | 'ICON',
  onUploaded: (assetId: string) => void | Promise<void>,
) {
  const { t } = useTranslation();
  const getMessage = useUploadMessage();
  const [upload, setUpload] = useState<Upload | null>(null);
  const previewUrl = upload?.previewUrl;

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const start = async (file: File) => {
    const controller = new AbortController();
    const { signal } = controller;
    const cancel = () => {
      controller.abort();
      setUpload(null);
    };

    // `uploadImage` refuses an invalid file at once: nothing to show.
    if (!validateImage(file)) setUpload({ file, previewUrl: URL.createObjectURL(file), progress: 0, cancel });
    try {
      const { id } = await uploadImage({
        pageId,
        purpose,
        file,
        signal,
        onProgress: (progress) => {
          if (!signal.aborted) setUpload((current) => current && { ...current, progress });
        },
      });
      await onUploaded(id);
    } catch (error) {
      if (signal.aborted) return;
      const failure = getUploadFailure(error);
      const retry = {
        label: t('editor.upload.retry'),
        onClick: () => {
          void start(file);
        },
      };
      toast.error(getMessage(file, failure), {
        action: RETRYABLE_REASONS.includes(failure.reason) ? retry : undefined,
      });
    } finally {
      if (!signal.aborted) setUpload(null); // cancelling already did, and another upload may have started since
    }
  };

  return { upload, start };
}

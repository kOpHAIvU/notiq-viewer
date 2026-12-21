import { type FileRejection, toast } from '@vulh/dsys';
import { useEffect, useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';
import { getUploadErrorKey, uploadImage } from '~/services/uploadImage';

interface Upload {
  previewUrl: string;
  progress: number;
}

/** Uploads one image at a time and hands its asset id to `onUploaded`. `upload` is null when nothing is running. */
export function useImageUpload(
  pageId: string,
  purpose: 'COVER' | 'ICON',
  onUploaded: (assetId: string) => void | Promise<void>,
) {
  const { t } = useTranslation();
  const [upload, setUpload] = useState<Upload | null>(null);
  const previewUrl = upload?.previewUrl;

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const start = async (file: File) => {
    setUpload({ previewUrl: URL.createObjectURL(file), progress: 0 });
    try {
      const assetId = await uploadImage({
        pageId,
        purpose,
        file,
        onProgress: (progress) => setUpload((current) => current && { ...current, progress }),
      });
      await onUploaded(assetId);
    } catch (error) {
      toast.error(t(getUploadErrorKey(error)));
    } finally {
      setUpload(null);
    }
  };

  const reject = (rejections: FileRejection[]) => {
    toast.error(t(rejections[0].reason === 'size' ? 'page.upload.tooLarge' : 'page.upload.typeNotAllowed'));
  };

  return { upload, start, reject };
}

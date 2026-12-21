import { IMAGE_MAX_BYTES } from '~/constants/upload';
import type { UploadFailure } from '~/utils/uploadFailure';

import { useFileSize } from './useFileSize';
import { useTranslation } from './useTranslation';

/** The backend's limit is per hour. */
const RATE_WINDOW_SECONDS = 3600;

/** Tells the user why a file didn't upload and what to do. */
export function useUploadMessage() {
  const { t } = useTranslation();
  const formatSize = useFileSize();

  return (file: File, { reason, retryAfterSeconds = RATE_WINDOW_SECONDS }: UploadFailure) =>
    t(`editor.upload.errors.${reason}`, {
      size: formatSize(file.size),
      limit: formatSize(IMAGE_MAX_BYTES),
      minutes: Math.max(1, Math.ceil(retryAfterSeconds / 60)),
    });
}

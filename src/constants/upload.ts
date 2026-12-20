export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/gif,image/webp';

export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** The backend's `UploadErrorCode` values (notiq-backend docs/specs/image-upload-s3.md §7) → translation keys. */
export const UPLOAD_ERROR_KEY: Record<number, string> = {
  301: 'page.upload.typeNotAllowed',
  302: 'page.upload.tooLarge',
  304: 'page.upload.verify',
  305: 'page.upload.rateLimited',
};

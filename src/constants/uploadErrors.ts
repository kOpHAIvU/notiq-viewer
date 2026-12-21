/** The backend's `UploadErrorCode` values (notiq-backend docs/specs/image-upload-s3.md §7). */
export const UPLOAD_ERROR_CODE = {
  UPLOAD_TYPE_NOT_ALLOWED: 301,
  UPLOAD_TOO_LARGE: 302,
  UPLOAD_NOT_FOUND: 303,
  UPLOAD_VERIFY_FAILED: 304,
  UPLOAD_RATE_LIMITED: 305,
} as const;

/** Why an upload failed. Each has a message in `editor.upload.errors`. */
export type UploadFailureReason =
  'tooLarge' | 'typeNotAllowed' | 'heic' | 'network' | 'verify' | 'rateLimited' | 'pageUnavailable' | 'failed';

/** Failures where sending the same file again can work. The others need another file. */
export const RETRYABLE_REASONS: readonly UploadFailureReason[] = ['network', 'rateLimited', 'failed'];

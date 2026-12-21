import { PAGE_ERROR_CODE } from '~/constants/pageErrors';
import { IMAGE_ACCEPT, IMAGE_MAX_BYTES } from '~/constants/upload';
import { UPLOAD_ERROR_CODE, type UploadFailureReason } from '~/constants/uploadErrors';

import { getErrorCode, getErrorNumber, isConnectionError } from './graphqlError';

export interface UploadFailure {
  reason: UploadFailureReason;
  /** With `rateLimited`: when the server accepts uploads again. */
  retryAfterSeconds?: number;
}

/** An upload that failed for a reason found in the browser or in S3's answer. */
export class UploadError extends Error {
  public readonly reason: UploadFailureReason;

  public constructor(reason: UploadFailureReason) {
    super(`Upload failed: ${reason}`);
    this.name = 'UploadError';
    this.reason = reason;
  }
}

const REASON_BY_CODE: Record<number, UploadFailureReason | undefined> = {
  [UPLOAD_ERROR_CODE.UPLOAD_TYPE_NOT_ALLOWED]: 'typeNotAllowed',
  [UPLOAD_ERROR_CODE.UPLOAD_TOO_LARGE]: 'tooLarge',
  [UPLOAD_ERROR_CODE.UPLOAD_VERIFY_FAILED]: 'verify',
  [UPLOAD_ERROR_CODE.UPLOAD_RATE_LIMITED]: 'rateLimited',
  [PAGE_ERROR_CODE.PAGE_NOT_FOUND]: 'pageUnavailable',
  [PAGE_ERROR_CODE.PAGE_IN_TRASH]: 'pageUnavailable',
};

const ALLOWED_TYPES = IMAGE_ACCEPT.split(',');

/** Most browsers report no type for HEIC, so the name counts too. */
const isHeic = ({ name, type }: File) => /^image\/hei[cf]/.test(type) || /\.hei[cf]$/i.test(name);

/** Checks a file before anything is sent. Null when it can be uploaded. */
export function validateImage(file: File): UploadFailureReason | null {
  if (isHeic(file)) return 'heic';
  if (!ALLOWED_TYPES.includes(file.type)) return 'typeNotAllowed';
  if (file.size > IMAGE_MAX_BYTES) return 'tooLarge';
  if (file.size === 0) return 'verify';
  return null;
}

export function getUploadFailure(error: unknown): UploadFailure {
  if (error instanceof UploadError) return { reason: error.reason };
  const reason = REASON_BY_CODE[getErrorCode(error) ?? 0];
  if (reason === 'rateLimited') return { reason, retryAfterSeconds: getErrorNumber(error, 'retryAfterSeconds') };
  return { reason: reason ?? (isConnectionError(error) ? 'network' : 'failed') };
}

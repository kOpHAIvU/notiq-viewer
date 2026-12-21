import { MAX_PARALLEL_UPLOADS } from '~/constants/upload';
import { COMPLETE_IMAGE_UPLOAD, CREATE_IMAGE_UPLOAD } from '~/graphql/mutations/asset';
import { mutate } from '~/services/graphServices/page';
import { createTaskQueue } from '~/utils/taskQueue';
import { UploadError, validateImage } from '~/utils/uploadFailure';

interface UploadOptions {
  pageId: string;
  purpose: 'BLOCK' | 'COVER' | 'ICON';
  file: File;
  /** 0–100 */
  onProgress: (percent: number) => void;
  /** Cancels the upload. The object S3 may already have expires there on its own. */
  signal: AbortSignal;
}

interface UploadTarget {
  uploadId: string;
  url: string;
  fields: Record<string, string>;
}

export interface UploadedAsset {
  id: string;
  width: number;
  height: number;
}

/** S3 checks the size and type the file was announced with, and answers with an XML error when they don't match. */
function getRefusal({ status, responseText }: XMLHttpRequest): UploadError {
  if (responseText.includes('EntityTooLarge')) return new UploadError('tooLarge');
  if (status === 403 && !responseText.includes('expired')) return new UploadError('typeNotAllowed');
  return new UploadError('failed');
}

/** Multipart POST straight to S3. XHR, because fetch can't report upload progress. */
function postFile({ url, fields }: UploadTarget, { file, onProgress, signal }: UploadOptions) {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => body.append(name, value));
  body.append('file', file); // S3 ignores every field after the file

  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(getRefusal(xhr));
    };
    xhr.onerror = () => reject(new UploadError('network'));
    xhr.onabort = () => reject(signal.reason as Error);
    xhr.onloadend = () => signal.removeEventListener('abort', abort);
    signal.addEventListener('abort', abort);
    xhr.open('POST', url);
    xhr.send(body);
  });
}

const runInQueue = createTaskQueue(MAX_PARALLEL_UPLOADS);

/**
 * Uploads an image (docs/specs/image-upload.md §5) and returns its asset. Rejects when it fails (`getUploadFailure`
 * tells why) or when `signal` aborts. Never log what this handles: the upload URL and fields carry signatures.
 */
export async function uploadImage(options: UploadOptions): Promise<UploadedAsset> {
  const { pageId, purpose, file, signal } = options;
  const invalid = validateImage(file);
  if (invalid) throw new UploadError(invalid);

  return runInQueue(async () => {
    signal.throwIfAborted();
    const { createImageUpload: target } = await mutate<{ createImageUpload: UploadTarget }>(CREATE_IMAGE_UPLOAD, {
      input: { pageId, purpose, fileName: file.name, contentType: file.type, size: file.size },
    });
    signal.throwIfAborted();
    await postFile(target, options);
    signal.throwIfAborted();
    const { completeImageUpload: asset } = await mutate<{ completeImageUpload: UploadedAsset }>(COMPLETE_IMAGE_UPLOAD, {
      uploadId: target.uploadId,
    });
    signal.throwIfAborted();
    return asset;
  });
}

import { UPLOAD_ERROR_KEY } from '~/constants/upload';
import { COMPLETE_IMAGE_UPLOAD, CREATE_IMAGE_UPLOAD } from '~/graphql/mutations/asset';
import { mutate } from '~/services/graphServices/page';
import { getErrorCode } from '~/utils/graphqlError';

interface UploadOptions {
  pageId: string;
  purpose: 'BLOCK' | 'COVER' | 'ICON';
  file: File;
  /** 0–100 */
  onProgress: (percent: number) => void;
}

interface UploadTarget {
  uploadId: string;
  url: string;
  fields: Record<string, string>;
}

/** Multipart POST straight to S3. XHR, because fetch can't report upload progress. */
function postFile({ url, fields }: UploadTarget, file: File, onProgress: UploadOptions['onProgress']) {
  const body = new FormData();
  Object.entries(fields).forEach(([name, value]) => body.append(name, value));
  body.append('file', file); // S3 ignores every field after the file

  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload refused with status ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('Upload failed'));
    xhr.open('POST', url);
    xhr.send(body);
  });
}

/** Uploads a block image, cover or icon (docs/specs/image-upload.md §5) and returns its asset id. */
export async function uploadImage({ pageId, purpose, file, onProgress }: UploadOptions): Promise<string> {
  const { createImageUpload: target } = await mutate<{ createImageUpload: UploadTarget }>(CREATE_IMAGE_UPLOAD, {
    input: { pageId, purpose, fileName: file.name, contentType: file.type, size: file.size },
  });
  await postFile(target, file, onProgress);
  const { completeImageUpload: asset } = await mutate<{ completeImageUpload: { id: string } }>(COMPLETE_IMAGE_UPLOAD, {
    uploadId: target.uploadId,
  });
  return asset.id;
}

export const getUploadErrorKey = (error: unknown) => UPLOAD_ERROR_KEY[getErrorCode(error) ?? 0] ?? 'page.upload.failed';

import { useSyncExternalStore } from 'react';

import { toAssetRef } from '~/services/assetUrls';
import { uploadImage } from '~/services/uploadImage';
import { getUploadFailure, type UploadFailure, validateImage } from '~/utils/uploadFailure';

type BlockUpload =
  | { status: 'uploading'; file: File; previewUrl: string; progress: number; abort: () => void }
  | { status: 'failed'; file: File; failure: UploadFailure }
  | { status: 'uploaded' };

interface BlockUploadOptions {
  blockId: string;
  pageId: string;
  file: File;
}

/** What to store in the block once its image is uploaded. */
interface UploadedImage {
  url: string;
  name: string;
  width: number;
  height: number;
}

// Outside React: an upload goes on while the editor unmounts and remounts its block.
const uploads = new Map<string, BlockUpload>();
const listeners = new Set<() => void>();

function setUpload(blockId: string, upload: BlockUpload | null) {
  if (upload) uploads.set(blockId, upload);
  else uploads.delete(blockId);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The block's upload, or undefined if it has none. */
export const useBlockUpload = (blockId: string) => useSyncExternalStore(subscribe, () => uploads.get(blockId));

/** Stops a running upload, or forgets a failed one. */
export function clearBlockUpload(blockId: string) {
  const upload = uploads.get(blockId);
  if (upload?.status === 'uploading') upload.abort();
  setUpload(blockId, null);
}

/**
 * Uploads an image for a block, which shows the progress and any failure. Resolves with what to store in the block,
 * or null if the upload failed, was cancelled or was replaced by another one. Never rejects.
 */
export async function uploadBlockImage({ blockId, pageId, file }: BlockUploadOptions): Promise<UploadedImage | null> {
  clearBlockUpload(blockId);

  const invalid = validateImage(file);
  if (invalid) {
    setUpload(blockId, { status: 'failed', file, failure: { reason: invalid } });
    return null;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const previewUrl = URL.createObjectURL(file);
  const showProgress = (progress: number) => {
    if (signal.aborted) return;
    setUpload(blockId, { status: 'uploading', file, previewUrl, progress, abort: () => controller.abort() });
  };

  showProgress(0);
  try {
    const { id, width, height } = await uploadImage({
      pageId,
      purpose: 'BLOCK',
      file,
      onProgress: showProgress,
      signal,
    });
    setUpload(blockId, { status: 'uploaded' });
    return { url: toAssetRef(id), name: file.name, width, height };
  } catch (error) {
    if (!signal.aborted) setUpload(blockId, { status: 'failed', file, failure: getUploadFailure(error) });
    return null;
  } finally {
    URL.revokeObjectURL(previewUrl);
  }
}

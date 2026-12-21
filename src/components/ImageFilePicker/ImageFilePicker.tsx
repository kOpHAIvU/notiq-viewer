import { FilePicker } from '@vulh/dsys';
import type { ReactNode } from 'react';

import { IMAGE_ACCEPT } from '~/constants/upload';

const NO_FILES: File[] = [];

interface ImageFilePickerProps {
  /** Also gets files that can't be uploaded, so the upload can say what's wrong with them. */
  onFile: (file: File) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** Picks one image for `uploadImage`, which checks it. Compose with the FilePicker parts. */
export function ImageFilePicker({ onFile, ...props }: ImageFilePickerProps) {
  return (
    <FilePicker
      value={NO_FILES}
      accept={IMAGE_ACCEPT}
      onValueChange={([file]) => onFile(file)}
      onReject={(rejections) => {
        const refused = rejections.find(({ reason }) => reason !== 'count'); // `count`: more than one file dropped
        if (refused) onFile(refused.file);
      }}
      {...props}
    />
  );
}

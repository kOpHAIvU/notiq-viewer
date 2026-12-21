import Image from 'next/image';

import { UploadProgress } from '~/components/UploadProgress';

interface UploadingImageProps {
  file: File;
  previewUrl: string;
  progress: number;
  onCancel: () => void;
}

export function UploadingImage({ file, previewUrl, progress, onCancel }: UploadingImageProps) {
  return (
    <div className="relative min-h-[120px] overflow-hidden rounded-md bg-muted">
      {/* No height until it decodes: the panel shows alone. */}
      <Image src={previewUrl} alt="" width={0} height={0} unoptimized className="h-auto w-full opacity-50" />
      <UploadProgress
        file={file}
        progress={progress}
        onCancel={onCancel}
        className="absolute inset-x-0 bottom-0 bg-background/90 px-4 py-3"
      />
    </div>
  );
}

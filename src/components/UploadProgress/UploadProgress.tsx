import { Button, cn, Progress, Text } from '@vulh/dsys';

import { useFileSize } from '~/hooks/useFileSize';
import { useTranslation } from '~/hooks/useTranslation';

interface UploadProgressProps {
  file: File;
  /** 0–100 */
  progress: number;
  onCancel: () => void;
  /** Puts Cancel next to the percentage, for covers and icons. */
  compact?: boolean;
  className?: string;
}

/** File name, progress and Cancel for a running upload. */
export function UploadProgress({ file, progress, onCancel, compact = false, className }: UploadProgressProps) {
  const { t } = useTranslation();
  const formatSize = useFileSize();
  const cancelButton = (
    <Button variant="ghost" size="xs" className="self-start max-md:h-11 max-md:px-3" onClick={onCancel}>
      {t('editor.upload.cancel')}
    </Button>
  );

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <Text size="sm" className="min-w-0 flex-1 truncate">
          {file.name} · {formatSize(file.size)}
        </Text>
        <Text size="sm" variant="muted" className="tabular-nums">
          {progress}%
        </Text>
        {compact && cancelButton}
      </div>
      <Progress value={progress} aria-label={t('editor.upload.progress', { fileName: file.name })} />
      {!compact && cancelButton}
    </div>
  );
}

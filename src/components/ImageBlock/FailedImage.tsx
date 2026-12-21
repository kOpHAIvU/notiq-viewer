import { Alert, AlertDescription, Button, useFilePicker } from '@vulh/dsys';

import { ImageFilePicker } from '~/components/ImageFilePicker';
import { RETRYABLE_REASONS } from '~/constants/uploadErrors';
import { useTranslation } from '~/hooks/useTranslation';
import { useUploadMessage } from '~/hooks/useUploadMessage';
import type { UploadFailure } from '~/utils/uploadFailure';

function ChooseAnotherButton() {
  const { t } = useTranslation();
  const { openDialog } = useFilePicker();
  return (
    <Button variant="outline" size="sm" className="max-md:h-11" onClick={openDialog}>
      {t('editor.upload.chooseAnother')}
    </Button>
  );
}

interface FailedImageProps {
  file: File;
  failure: UploadFailure;
  /** Uploads the same file again, or another one. */
  onFile: (file: File) => void;
  onRemove: () => void;
}

export function FailedImage({ file, failure, onFile, onRemove }: FailedImageProps) {
  const { t } = useTranslation();
  const getMessage = useUploadMessage();

  return (
    <ImageFilePicker onFile={onFile}>
      <Alert variant="destructive" className="flex items-center gap-3 max-sm:flex-wrap">
        <AlertDescription className="flex-1 max-sm:basis-3/4">{getMessage(file, failure)}</AlertDescription>
        {RETRYABLE_REASONS.includes(failure.reason) ? (
          <Button variant="outline" size="sm" className="max-md:h-11" onClick={() => onFile(file)}>
            {t('editor.upload.retry')}
          </Button>
        ) : (
          <ChooseAnotherButton />
        )}
        <Button variant="ghost" size="sm" className="max-md:h-11" onClick={onRemove}>
          {t('editor.upload.remove')}
        </Button>
      </Alert>
    </ImageFilePicker>
  );
}

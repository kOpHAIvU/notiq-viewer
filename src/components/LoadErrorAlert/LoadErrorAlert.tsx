import { Alert, AlertDescription, AlertTitle, Button } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

interface LoadErrorAlertProps {
  title: string;
  onRetry: () => void;
}

/** Fills the page column when loading failed. The sidebar stays usable. */
export function LoadErrorAlert({ title, onRetry }: LoadErrorAlertProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full max-w-[720px] px-5 pt-6 md:px-6">
      <Alert variant="destructive">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>
          <p>{t('workspace.loadError.description')}</p>
          <Button variant="outline" size="sm" className="mt-2 text-foreground max-md:h-11" onClick={onRetry}>
            {t('workspace.loadError.retry')}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}

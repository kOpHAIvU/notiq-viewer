import { Alert, AlertTitle, Button } from '@vulh/dsys';

import { DeleteForeverDialog } from '~/components/DeleteForeverDialog';
import { useTranslation } from '~/hooks/useTranslation';

interface TrashBannerProps {
  title: string;
  onRestore: () => void;
  onDeleteForever: () => void;
}

export function TrashBanner({ title, onRestore, onDeleteForever }: TrashBannerProps) {
  const { t } = useTranslation();

  return (
    <Alert variant="destructive" className="flex flex-wrap items-center gap-2 rounded-none border-x-0 border-t-0 py-2">
      <AlertTitle>{t('trash.banner')}</AlertTitle>
      <div className="flex gap-2 sm:ml-auto">
        <Button variant="outline" size="sm" className="text-foreground max-md:h-11" onClick={onRestore}>
          {t('trash.restorePage')}
        </Button>
        <DeleteForeverDialog title={title} onConfirm={onDeleteForever}>
          <Button variant="destructive" size="sm" className="max-md:h-11">
            {t('trash.deleteForever')}
          </Button>
        </DeleteForeverDialog>
      </div>
    </Alert>
  );
}

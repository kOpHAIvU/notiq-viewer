import {
  Alert,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  Button,
} from '@vulh/dsys';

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
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="max-md:h-11">
              {t('trash.deleteForever')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t('trash.confirmTitle', { title: title || t('page.title.untitled') })}
              </AlertDialogTitle>
              <AlertDialogDescription>{t('trash.confirmBody')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('trash.cancel')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={onDeleteForever}>
                {t('trash.deleteForever')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Alert>
  );
}

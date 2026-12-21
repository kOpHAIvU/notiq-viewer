import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@vulh/dsys';
import type { ReactNode } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

interface DeleteForeverDialogProps {
  title: string;
  onConfirm: () => void;
  /** The button that opens it. */
  children: ReactNode;
}

export function DeleteForeverDialog({ title, onConfirm, children }: DeleteForeverDialogProps) {
  const { t } = useTranslation();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('trash.confirmTitle', { title: title || t('page.title.untitled') })}</AlertDialogTitle>
          <AlertDialogDescription>{t('trash.confirmBody')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('trash.cancel')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {t('trash.deleteForever')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

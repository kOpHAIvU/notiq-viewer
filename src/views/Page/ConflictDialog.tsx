import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  toast,
} from '@vulh/dsys';
import { useRef, useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

interface ConflictDialogProps {
  open: boolean;
  /** The text on screen, as Markdown. */
  getText: () => string;
  /** Shows the server's version. Rejects if it can't be loaded. */
  onReload: () => Promise<void>;
}

/** The page changed somewhere else while it had unsaved text here. Only Reload closes it. */
export function ConflictDialog({ open, getText, onReload }: ConflictDialogProps) {
  const { t } = useTranslation();
  const reloadRef = useRef<HTMLButtonElement>(null);
  const [reloading, setReloading] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      toast.success(t('page.conflict.copied'));
    } catch {
      toast.error(t('page.conflict.copyError'));
    }
  };

  const reload = async () => {
    setReloading(true);
    try {
      await onReload();
    } catch {
      toast.error(t('page.conflict.reloadError'));
    }
    setReloading(false);
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent
        className="sm:max-w-md"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          reloadRef.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{t('page.conflict.title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('page.conflict.body')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            className="max-md:h-11"
            onClick={() => {
              void copy();
            }}
          >
            {t('page.conflict.copy')}
          </AlertDialogCancel>
          <AlertDialogAction
            ref={reloadRef}
            className="max-md:h-11"
            disabled={reloading}
            onClick={() => {
              void reload();
            }}
          >
            {t('page.conflict.reload')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

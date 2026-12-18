'use client';

import { Button } from '@vulh/dsys';
import Link from 'next/link';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

export default function NotFoundLayout() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">{t('notFound.badge')}</p>
      <h1 className="text-7xl font-semibold tracking-tight">404</h1>
      <p className="text-lg font-medium">{t('notFound.title')}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{t('notFound.message')}</p>
      <Button className="mt-4" asChild>
        <Link href={ROUTERS.HOME}>{t('notFound.goHome')}</Link>
      </Button>
    </main>
  );
}

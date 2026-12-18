'use client';

import { Button } from '@vulh/dsys';
import Link from 'next/link';
import { Trans } from 'react-i18next';

import { Illustration } from '~/components/Illustration';
import { IMAGES } from '~/constants/images';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

/** Home page for visitors who are not signed in. */
export default function GuestDashboard() {
  const { t } = useTranslation();

  return (
    <section className="flex w-full max-w-md animate-in flex-col items-center gap-6 text-center duration-300 fade-in slide-in-from-bottom-4">
      <Illustration src={IMAGES.guestIllustration} width={224} height={120} className="text-primary" />

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          <Trans i18nKey="guestDashboard.welcome" components={{ b: <span className="text-primary" /> }} />
        </h1>
        <p className="text-muted-foreground">{t('guestDashboard.subtitle')}</p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" asChild>
          <Link href={ROUTERS.SIGN_IN}>{t('common.signIn')}</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href={ROUTERS.SIGN_UP}>{t('guestDashboard.createAnAccount')}</Link>
        </Button>
      </div>
    </section>
  );
}

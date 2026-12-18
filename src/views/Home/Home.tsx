'use client';

import { Button } from '@vulh/dsys';

import { GuestDashboard } from '~/components/GuestDashboard';
import { Illustration } from '~/components/Illustration';
import { IMAGES } from '~/constants/images';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useSignOut } from '~/hooks/useSignOut';
import { useTranslation } from '~/hooks/useTranslation';

export default function Home() {
  const { t } = useTranslation();
  const currentUser = useGetCurrentUser();
  const signOut = useSignOut();

  if (!currentUser?.id) {
    return <GuestDashboard />;
  }

  return (
    <section className="flex w-full max-w-md animate-in flex-col items-center gap-6 text-center duration-300 fade-in">
      <Illustration src={IMAGES.homeIllustration} width={300} height={192} className="text-primary" />
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t('home.welcome', { name: currentUser.fullName || currentUser.email })}
        </h1>
        <p className="text-muted-foreground">{t('home.signedInAs', { email: currentUser.email })}</p>
      </div>
      <Button size="lg" variant="outline" onClick={signOut}>
        {t('home.signOut')}
      </Button>
    </section>
  );
}

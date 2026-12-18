'use client';

import { Button, Input } from '@vulh/dsys';
import type { SubmitEvent } from 'react';

import { AuthCard } from '~/components/AuthCard';
import { FormField } from '~/components/FormField';
import { PasswordInput } from '~/components/PasswordInput';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

import { useSignIn } from './hooks/useSignIn';

export const SignIn = () => {
  const { t } = useTranslation();
  const { values, fieldErrors, ui, actions } = useSignIn();
  const busy = ui.isLoading || ui.googleLoading;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    actions.submit().catch(() => undefined);
  };

  return (
    <AuthCard
      title={t('common.signIn')}
      description={t('signIn.welcome')}
      notice={ui.alertTranslationKey ? t(ui.alertTranslationKey) : null}
      error={ui.googleError}
      googleLoading={ui.googleLoading}
      disabled={busy}
      onGoogleSuccess={actions.handleGoogleSuccess}
      onGoogleFailure={actions.handleGoogleFailure}
      footerText={t('signIn.doNotHaveAnAccount')}
      footerLinkLabel={t('common.signUp')}
      footerHref={ROUTERS.SIGN_UP}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <FormField id="email" label={t('common.email')} error={fieldErrors.email} required>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t('placeholder.email')}
            value={values.email}
            disabled={busy}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            onChange={(e) => {
              actions.clearGoogleError();
              actions.setEmailValue(e.currentTarget.value);
            }}
          />
        </FormField>

        <FormField id="password" label={t('common.password')} error={fieldErrors.password} required>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder={t('placeholder.password')}
            value={values.password}
            disabled={busy}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
            onChange={(e) => {
              actions.clearGoogleError();
              actions.setPasswordValue(e.currentTarget.value);
            }}
          />
        </FormField>

        <Button type="submit" size="lg" className="mt-2 w-full" loading={ui.isLoading} disabled={ui.googleLoading}>
          {t('common.signIn')}
        </Button>
      </form>
    </AuthCard>
  );
};

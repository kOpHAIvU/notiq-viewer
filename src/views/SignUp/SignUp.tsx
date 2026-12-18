'use client';

import { Button, Checkbox, Input, Label } from '@vulh/dsys';
import type { SubmitEvent } from 'react';
import { Trans } from 'react-i18next';

import { AuthCard } from '~/components/AuthCard';
import { FormField } from '~/components/FormField';
import { PasswordInput } from '~/components/PasswordInput';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

import { useSignUp } from './hooks/useSignUp';

export const SignUp = () => {
  const { t } = useTranslation();
  const { values, fieldErrors, ui, actions } = useSignUp();
  const busy = ui.isLoading || ui.googleLoading;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.acceptStatus) return;
    actions.submit().catch(() => undefined);
  };

  const errorProps = (id: string, error: string) => ({
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  });

  return (
    <AuthCard
      title={t('common.signUp')}
      description={t('signUp.welcome')}
      error={ui.googleError}
      googleLoading={ui.googleLoading}
      disabled={busy}
      onGoogleSuccess={actions.handleGoogleSuccess}
      onGoogleFailure={actions.handleGoogleFailure}
      footerText={t('signIn.alreadyHaveAnAccount')}
      footerLinkLabel={t('common.signIn')}
      footerHref={ROUTERS.SIGN_IN}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <FormField id="fullName" label={t('signUp.fullName')} error={fieldErrors.fullName} required>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            placeholder={t('signUp.fullName')}
            value={values.fullName}
            disabled={busy}
            {...errorProps('fullName', fieldErrors.fullName)}
            onChange={(e) => {
              actions.clearGoogleError();
              actions.setFullName(e.currentTarget.value);
            }}
          />
        </FormField>

        <FormField id="email" label={t('signUp.email')} error={fieldErrors.email} required>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t('placeholder.email')}
            value={values.email}
            disabled={busy}
            {...errorProps('email', fieldErrors.email)}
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
            autoComplete="new-password"
            placeholder={t('signUp.password')}
            value={values.password}
            disabled={busy}
            {...errorProps('password', fieldErrors.password)}
            onChange={(e) => {
              actions.clearGoogleError();
              actions.setPassword(e.currentTarget.value);
            }}
          />
        </FormField>

        <FormField id="confirmPassword" label={t('signUp.rePassword')} error={fieldErrors.confirmPassword} required>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder={t('signUp.rePassword')}
            value={values.confirmPassword}
            disabled={busy}
            {...errorProps('confirmPassword', fieldErrors.confirmPassword)}
            onChange={(e) => {
              actions.clearGoogleError();
              actions.setConfirmPassword(e.currentTarget.value);
            }}
          />
        </FormField>

        <div className="flex items-start gap-2.5">
          <Checkbox
            id="acceptTerms"
            className="mt-0.5"
            checked={values.acceptStatus}
            disabled={busy}
            onCheckedChange={(checked) => actions.setAcceptStatus(checked === true)}
          />
          <Label htmlFor="acceptTerms" className="text-sm leading-snug font-normal text-muted-foreground">
            <span>
              <Trans
                i18nKey="signUp.serviceAndPolicy"
                components={{ b: <span className="font-medium text-foreground" /> }}
              />
            </span>
          </Label>
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          loading={ui.isLoading}
          disabled={!values.acceptStatus || ui.googleLoading}
        >
          {t('common.signUp')}
        </Button>
      </form>
    </AuthCard>
  );
};

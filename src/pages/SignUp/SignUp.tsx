import {
  Alert,
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Text,
  Title,
  Divider,
  Stack,
  Group,
  Anchor,
  Checkbox,
  LoadingOverlay,
} from '@mantine/core';
import React from 'react';
import { Trans } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Logo from '~/assets/logo.svg';
import { GoogleSignInButton } from '~/components/GoogleSignInButton';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

import { useSignUp } from './hooks/useSignUp';

import styles from './SignUp.module.scss';

export const SignUp = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    values,
    fieldErrors,
    ui,
    actions,
  } = useSignUp();

  return (
    <Paper className={styles.card} shadow="xl" radius="xl" p="xl">
      <LoadingOverlay visible={ui.isLoading || ui.googleLoading} zIndex={1000} overlayProps={{ radius: 'xl', blur: 3 }} />

      <Stack align="center" gap="xs" mb="lg">
        <img
          src={Logo}
          alt={t('accessibility.logo')}
          className={styles.logo}
          onClick={() => navigate(ROUTERS.HOME)}
        />
        <Title order={2} className={styles.title}>
          {t('common.signUp')}
        </Title>
        <Text size="lg" c="dimmed">
          {t('signUp.welcome')}
        </Text>
      </Stack>

      {ui.googleError && (
        <Alert color="red" radius="md" mb="md" variant="light" classNames={{ root: styles.alertRoot }}>
          <Text size="xl">{ui.googleError}</Text>
        </Alert>
      )}

      <GoogleSignInButton
        disabled={ui.isLoading || ui.googleLoading}
        onSuccess={actions.handleGoogleSuccess}
        onFailure={actions.handleGoogleFailure}
      />

      <Divider
        classNames={{ label: styles.divider }}
        label={<Text size='lg'>{t('common.or')}</Text>}
        labelPosition="center"
        my="md"
      />

      <Stack gap="md">
        <TextInput
          label={t('signUp.fullName')}
          placeholder={t('signUp.fullName')}
          required
          value={values.fullName}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setFullName(e.currentTarget.value);
          }}
          error={fieldErrors.fullName}
          size="xl"
          classNames={{ label: styles.label }}
        />
        <TextInput
          label={t('signUp.email')}
          placeholder={t('signUp.email')}
          required
          value={values.email}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setEmailValue(e.currentTarget.value);
          }}
          error={fieldErrors.email}
          size="xl"
          autoComplete="email"
          classNames={{ label: styles.label }}
        />
        <PasswordInput
          label={t('common.password')}
          placeholder={t('signUp.password')}
          required
          value={values.password}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setPassword(e.currentTarget.value);
          }}
          error={fieldErrors.password}
          size="xl"
          autoComplete="new-password"
          classNames={{ label: styles.label }}
        />
        <PasswordInput
          label={t('signUp.rePassword')}
          placeholder={t('signUp.rePassword')}
          required
          value={values.confirmPassword}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setConfirmPassword(e.currentTarget.value);
          }}
          error={fieldErrors.confirmPassword}
          size="xl"
          autoComplete="new-password"
          classNames={{ label: styles.label }}
        />

        <Checkbox
          size="lg"
          checked={values.acceptStatus}
          onChange={(e) => actions.setAcceptStatus(e.currentTarget.checked)}
          color="var(--app-surface)"
          label={
            <Text size="lg">
              <Trans
                i18nKey="signUp.serviceAndPolicy"
                components={{ b: <Text span fw={600} c="var(--app-link)" /> }}
              />
            </Text>
          }
        />

        <Button
          fullWidth
          size="md"
          radius="md"
          mt="xs"
          onClick={() => {
            actions.submit().catch(() => undefined);
          }}
          disabled={!values.acceptStatus}
          loading={ui.isLoading}
          className={styles.submitBtn}
        >
          {t('common.signUp')}
        </Button>
      </Stack>

      <Group justify="center" mt="lg" gap="xs">
        <Text size="lg" c="dimmed">
          {t('signIn.alreadyHaveAnAccount')}
        </Text>
        <Anchor
          size="lg"
          fw={600}
          onClick={() => navigate(ROUTERS.SIGN_IN)}
          className={styles.link}
        >
          {t('common.signIn')}
        </Anchor>
      </Group>
    </Paper>
  );
};

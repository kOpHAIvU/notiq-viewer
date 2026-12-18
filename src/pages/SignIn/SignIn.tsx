import {
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Text,
  Title,
  Divider,
  Alert,
  Stack,
  Group,
  Anchor,
  LoadingOverlay,
  Image,
} from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTERS } from '~/constants/routers';

import { useSignIn } from './hooks/useSignIn';
import Logo from '../../assets/logo.svg';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';

import styles from './SignIn.module.scss';

export const SignIn = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { values, fieldErrors, ui, actions } = useSignIn();

  return (
    <Paper className={styles.card} shadow="xl" radius="xl" p="xl">
      <LoadingOverlay
        visible={ui.isLoading || ui.googleLoading}
        zIndex={1000}
        overlayProps={{ radius: 'xl', blur: 3 }}
      />

      <Stack align="center" gap="xs" mb="lg">
        <Button variant="transparent" className={styles.logoBtn}>
          <Image
            src={Logo}
            alt={t('accessibility.logo')}
            className={styles.logo}
            onClick={() => navigate(ROUTERS.HOME)}
          />
        </Button>
        <Title order={2} className={styles.title}>
          {t('common.signIn')}
        </Title>
        <Text size="xl" c="dimmed">
          {t('signIn.welcome')}
        </Text>
      </Stack>

      {ui.alertTranslationKey && (
        <Alert color="orange" radius="md" mb="md" variant="light">
          <Text size="xl">{t(ui.alertTranslationKey)}</Text>
        </Alert>
      )}

      {ui.googleError && (
        <Alert color="red" radius="md" mb="md" variant="light">
          <Text size="xl">{ui.googleError}</Text>
        </Alert>
      )}

      <GoogleSignInButton
        disabled={ui.isLoading || ui.googleLoading}
        onSuccess={actions.handleGoogleSuccess}
        onFailure={actions.handleGoogleFailure}
      />

      <Divider label={<Text size="lg">{t('common.or')}</Text>} labelPosition="center" my="md" />

      <form className={styles.form}>
        <TextInput
          label={t('common.email')}
          placeholder={t('placeholder.email')}
          required
          value={values.email}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setEmailValue(e.currentTarget.value);
          }}
          error={fieldErrors.email}
          size="xl"
          name="email"
          autoComplete="email"
          classNames={{ label: styles.label }}
        />

        <PasswordInput
          label={t('common.password')}
          placeholder={t('placeholder.password')}
          required
          value={values.password}
          onChange={(e) => {
            actions.clearGoogleError();
            actions.setPasswordValue(e.currentTarget.value);
          }}
          error={fieldErrors.password}
          size="xl"
          name="password"
          autoComplete="current-password"
          classNames={{ label: styles.label }}
        />

        <Button
          fullWidth
          size="md"
          radius="md"
          mt="xs"
          onClick={() => {
            actions.submit().catch(() => undefined);
          }}
          loading={ui.isLoading}
          className={styles.submitBtn}
        >
          {t('common.signIn')}
        </Button>
      </form>

      <Group justify="center" mt="lg" gap="xs">
        <Text size="lg" c="dimmed">
          {t('signIn.doNotHaveAnAccount')}
        </Text>
        <Anchor
          size="lg"
          fw={600}
          onClick={() => navigate(ROUTERS.SIGN_UP)}
          className={styles.link}
          classNames={{ root: styles.link }}
        >
          {t('common.signUp')}
        </Anchor>
      </Group>
    </Paper>
  );
};

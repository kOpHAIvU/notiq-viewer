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
} from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Logo from '../../assets/logo.svg';
import { login } from '../../services/graphServices';

import styles from './SignIn.module.scss';

function isValidPassword(password: string) {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
}

export const SignIn = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [searchParams] = useSearchParams();
  const [error, setError] = useState(searchParams.get('error')?.trim());

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSignIn = async () => {
    let hasError = false;

    if (!emailValue) {
      setEmailError(t('Mandatory field'));
      hasError = true;
    } else if (!emailRegex.test(emailValue)) {
      setEmailError(t('Wrong format'));
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!isValidPassword(passwordValue)) {
      setPasswordError(t('Password must be 8+ chars with upper, lower, number & symbol.'));
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) return;

    setIsLoading(true);
    try {
      const result = await login(emailValue, passwordValue);
      if (result.success) {
        navigate('/');
        return;
      }
      const msg = result.message as string;
      if (msg === 'Gmail has been used.') setEmailError(t('Gmail has been used.'));
      else if (msg === "Account isn't active yet.") setEmailError(t("Account isn't active yet."));
      else if (msg === 'This is a google login account.') setError('gmail-account');
    } catch (err) {
      console.error('SignIn error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSignIn();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [emailValue, passwordValue]);

  return (
    <Paper className={styles.card} shadow="xl" radius="xl" p="xl">
      <LoadingOverlay visible={isLoading} zIndex={1000} overlayProps={{ radius: 'xl', blur: 3 }} />

      <Stack align="center" gap="xs" mb="lg">
        <img src={Logo} alt="Logo" onClick={() => navigate('/')} />
        <Title order={2} className={styles.title}>
          {t('common.signIn')}
        </Title>
        <Text size="lg" c="dimmed">
          {t('signIn.welcome')}
        </Text>
      </Stack>

      <a
        href={`${process.env.REACT_APP_BE_URI ?? ''}/auth/google/callback`}
        rel="noopener noreferrer"
        className={styles.googleButton}
      >
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
          alt="Google"
          className={styles.googleIcon}
        />
        <span>{t('signIn.continueWithGoogle')}</span>
      </a>

      <Divider label={t('or')} labelPosition="center" my="md" />

      {error === 'default-account' && (
        <Alert color="orange" radius="md" mb="md" variant="light">
          {t('signIn.defaultError')}
        </Alert>
      )}
      {error === 'gmail-account' && (
        <Alert color="orange" radius="md" mb="md" variant="light">
          {t('signIn.gmailAccountError')}
        </Alert>
      )}

      <Stack gap="md">
        <TextInput
          label={t('common.email')}
          placeholder={t('placeholder.email')}
          required
          value={emailValue}
          onChange={(e) => setEmailValue(e.currentTarget.value)}
          error={emailError}
          size="xl"
          autoComplete="email"
        />

        <PasswordInput
          label={t('common.password')}
          placeholder={t('placeholder.password')}
          required
          value={passwordValue}
          onChange={(e) => setPasswordValue(e.currentTarget.value)}
          error={passwordError}
          size="xl"
          autoComplete="current-password"
        />

        <Button
          fullWidth
          size="md"
          radius="md"
          mt="xs"
          onClick={handleSignIn}
          loading={isLoading}
          className={styles.submitBtn}
        >
          {t('common.signIn')}
        </Button>
      </Stack>

      <Group justify="center" mt="lg" gap="xs">
        <Text size="lg" c="dimmed">
          {t('signIn.doNotHaveAnAccount')}
        </Text>
        <Anchor size="lg" fw={600} onClick={() => navigate('/auth/signup')} className={styles.link}>
          {t('common.signUp')}
        </Anchor>
      </Group>
    </Paper>
  );
};

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Cookies from 'js-cookie';
import { useTranslation } from 'react-i18next';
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
import styles from './SignIn.module.scss';

function isValidPassword(password: string) {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
}

function SignIn() {
  const { t } = useTranslation('pages/SignIn');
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
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gmail: emailValue, password: passwordValue }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.message === 'Gmail has been used.') {
          setEmailError(t('Gmail has been used.'));
        } else if (errorData.message === "Account isn't active yet.") {
          setEmailError(t(`Account isn't active yet.`));
        } else if (errorData.message === 'This is a google login account.') {
          setError('gmail-account');
        }
        return;
      }

      const responseData = await res.json();
      if (responseData.message === 'Success') {
        Cookies.set('DITokens', responseData.data.access_token, { expires: 10 });
        navigate('/');
      }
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
  }, [emailValue, passwordValue]); // eslint-disable-line

  return (
    <Paper className={styles.card} shadow="xl" radius="xl" p="xl">
      <LoadingOverlay visible={isLoading} zIndex={1000} overlayProps={{ radius: 'xl', blur: 3 }} />

      <Stack align="center" gap="xs" mb="lg">
        <img alt="Logo" className={styles.logo} onClick={() => navigate('/')} />
        <Title order={2} className={styles.title}>
          {t('Sign In')}
        </Title>
        <Text size="sm" c="dimmed">
          {t('Welcome back to DI-PDF')}
        </Text>
      </Stack>

      <a
        href={`${process.env.REACT_APP_BE_URI}/auth/google/callback`}
        rel="noopener noreferrer"
        className={styles.googleButton}
      >
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
          alt="Google"
          className={styles.googleIcon}
        />
        <span>{t('Continue with Google')}</span>
      </a>

      <Divider label={t('or')} labelPosition="center" my="md" />

      {error === 'default-account' && (
        <Alert color="orange" radius="md" mb="md" variant="light">
          {t(
            'This email address is currently being used with email & password. Please sign in with email & password',
          )}
        </Alert>
      )}
      {error === 'gmail-account' && (
        <Alert color="orange" radius="md" mb="md" variant="light">
          {t('This email address is associated with a Google account. Please sign in using Google Sign-In.')}
        </Alert>
      )}

      <Stack gap="md">
        <TextInput
          label="Email"
          placeholder={t('Input email address')}
          required
          value={emailValue}
          onChange={(e) => setEmailValue(e.currentTarget.value)}
          error={emailError}
          size="md"
          autoComplete="email"
        />

        <PasswordInput
          label={t('Password')}
          placeholder={t('Input password')}
          required
          value={passwordValue}
          onChange={(e) => setPasswordValue(e.currentTarget.value)}
          error={passwordError}
          size="md"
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
          {t('Sign In')}
        </Button>
      </Stack>

      <Group justify="center" mt="lg" gap="xs">
        <Text size="sm" c="dimmed">
          {t('Do not have an account?')}
        </Text>
        <Anchor size="sm" fw={600} onClick={() => navigate('/auth/signup')} className={styles.link}>
          {t('Sign Up')}
        </Anchor>
      </Group>
    </Paper>
  );
}

export default SignIn;

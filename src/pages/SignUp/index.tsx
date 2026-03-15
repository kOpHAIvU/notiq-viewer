import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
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
  Modal,
} from '@mantine/core';
import styles from './SignUp.module.scss';

function isValidPassword(password: string) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[!@#$%^&*(),.?":{}|<>]/.test(password)
  );
}

function SignUp() {
  const { t } = useTranslation('pages/SignUp');
  const navigate = useNavigate();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const [fullName, setFullName] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [acceptStatus, setAcceptStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successPopup, setSuccessPopup] = useState(false);

  const [fullNameError, setFullNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [rePasswordError, setRePasswordError] = useState('');

  const handleSignUp = async () => {
    let hasError = false;

    if (!fullName) { setFullNameError(t('Mandatory field')); hasError = true; }
    else setFullNameError('');

    if (!emailValue) { setEmailError(t('Mandatory field')); hasError = true; }
    else if (!emailRegex.test(emailValue)) { setEmailError(t('Wrong format')); hasError = true; }
    else setEmailError('');

    if (!isValidPassword(password)) {
      setPasswordError(t('Password must be 8+ chars with upper, lower, number & symbol.'));
      hasError = true;
    } else setPasswordError('');

    if (rePassword !== password) {
      setRePasswordError(t('Passwords do not match'));
      hasError = true;
    } else setRePasswordError('');

    if (hasError) return;

    setIsLoading(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, gmail: emailValue, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.message === 'Gmail has been used.') setEmailError(t('Gmail has been used.'));
        return;
      }

      const responseData = await res.json();
      if (responseData.message === 'Success') setSuccessPopup(true);
    } catch (err) {
      console.error('SignUp error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await fetch(`${process.env.REACT_APP_BE_URI}/auth/send-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, gmail: emailValue, password }),
      });
    } catch (err) {
      console.error('Resend error:', err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && acceptStatus) {
        e.preventDefault();
        handleSignUp();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [fullName, emailValue, password, rePassword, acceptStatus]);

  return (
    <>
      <Paper className={styles.card} shadow="xl" radius="xl" p="xl">
        <LoadingOverlay visible={isLoading} zIndex={1000} overlayProps={{ radius: 'xl', blur: 3 }} />

        <Stack align="center" gap="xs" mb="lg">
          <img alt="Logo" className={styles.logo} onClick={() => navigate('/')} />
          <Title order={2} className={styles.title}>
            {t('Sign Up')}
          </Title>
          <Text size="sm" c="dimmed">
            {t('Create your DI-PDF account')}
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

        <Stack gap="sm">
          <TextInput
            label={t('Full name')}
            placeholder={t('Input full name')}
            required
            value={fullName}
            onChange={(e) => setFullName(e.currentTarget.value)}
            error={fullNameError}
            size="md"
          />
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
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            error={passwordError}
            size="md"
          />
          <PasswordInput
            label={t('Re-confirm Password')}
            placeholder={t('Re-confirm Password')}
            required
            value={rePassword}
            onChange={(e) => setRePassword(e.currentTarget.value)}
            error={rePasswordError}
            size="md"
          />

          <Checkbox
            checked={acceptStatus}
            onChange={(e) => setAcceptStatus(e.currentTarget.checked)}
            label={
              <Text size="sm">
                {t('I accept all')}{' '}
                <Text span fw={600} c="blue">
                  {t('Terms of Service')}
                </Text>{' '}
                {t('and')}{' '}
                <Text span fw={600} c="blue">
                  {t('Privacy Policy')}
                </Text>
              </Text>
            }
          />

          <Button
            fullWidth
            size="md"
            radius="md"
            mt="xs"
            onClick={handleSignUp}
            disabled={!acceptStatus}
            loading={isLoading}
            className={styles.submitBtn}
          >
            {t('Sign Up')}
          </Button>
        </Stack>

        <Group justify="center" mt="lg" gap="xs">
          <Text size="sm" c="dimmed">
            {t('Already have an account?')}
          </Text>
          <Anchor size="sm" fw={600} onClick={() => navigate('/auth/signin')} className={styles.link}>
            {t('Sign In')}
          </Anchor>
        </Group>
      </Paper>

      <Modal
        opened={successPopup}
        onClose={() => setSuccessPopup(false)}
        title={
          <Text fw={600} size="lg" c="blue">
            {t('Verify your email address')}
          </Text>
        }
        centered
        radius="lg"
        size="md"
      >
        <Stack align="center" gap="md" py="md">
          <img alt="Email" className={styles.emailImg} />
          <Text ta="center" size="sm">
            {t("We've just sent a verification email to")}{' '}
            <Text component="span" fw={700}>
              {emailValue}
            </Text>
            . {t('Please check your inbox')}.
          </Text>
          <Group gap="xs">
            <Text size="sm" c="dimmed">
              {t(`Didn't receive an email?`)}
            </Text>
            <Anchor size="sm" fw={600} onClick={handleResend} c="blue">
              {t('Resend verification link.')}
            </Anchor>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

export default SignUp;

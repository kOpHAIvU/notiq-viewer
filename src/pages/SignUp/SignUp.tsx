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
import React, { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Logo from '../../assets/logo.svg';
import { register, sendVerificationLink } from '../../services/graphServices';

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

export const SignUp = () => {
  const { t } = useTranslation();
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

    if (!fullName) {
      setFullNameError(t('Mandatory field'));
      hasError = true;
    } else setFullNameError('');

    if (!emailValue) {
      setEmailError(t('Mandatory field'));
      hasError = true;
    } else if (!emailRegex.test(emailValue)) {
      setEmailError(t('Wrong format'));
      hasError = true;
    } else setEmailError('');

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
      const result = await register(fullName, emailValue, password);
      if (result.success) setSuccessPopup(true);
      else if (result.message === 'Gmail has been used.') setEmailError(t('Gmail has been used.'));
    } catch (err) {
      console.error('SignUp error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await sendVerificationLink(fullName, emailValue, password);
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
          <img src={Logo} alt="Logo" className={styles.logo} onClick={() => navigate('/')} />
          <Title order={2} className={styles.title}>
            {t('common.signUp')}
          </Title>
          <Text size="lg" c="dimmed">
            {t('signUp.welcome')}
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

        <Stack gap="md">
          <TextInput
            label={t('signUp.fullName')}
            placeholder={t('signUp.fullName')}
            required
            value={fullName}
            onChange={(e) => setFullName(e.currentTarget.value)}
            error={fullNameError}
            size="xl"
          />
          <TextInput
            label={t('signUp.email')}
            placeholder={t('signUp.email')}
            required
            value={emailValue}
            onChange={(e) => setEmailValue(e.currentTarget.value)}
            error={emailError}
            size="xl"
            autoComplete="email"
          />
          <PasswordInput
            label={t('common.password')}
            placeholder={t('signUp.password')}
            required
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            error={passwordError}
            size="xl"
          />
          <PasswordInput
            label={t('signUp.rePassword')}
            placeholder={t('signUp.rePassword')}
            required
            value={rePassword}
            onChange={(e) => setRePassword(e.currentTarget.value)}
            error={rePasswordError}
            size="xl"
          />

          <Checkbox
            size="lg"
            checked={acceptStatus}
            onChange={(e) => setAcceptStatus(e.currentTarget.checked)}
            label={
              <Text size="lg">
                <Trans
                  i18nKey="signUp.serviceAndPolicy"
                  components={{ b: <Text span fw={600} c="var(--mantine-color-blue-6)" /> }}
                />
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
            {t('common.signUp')}
          </Button>
        </Stack>

        <Group justify="center" mt="lg" gap="xs">
          <Text size="lg" c="dimmed">
            {t('signIn.alreadyHaveAnAccount')}
          </Text>
          <Anchor size="sm" fw={600} onClick={() => navigate('/auth/signin')} className={styles.link}>
            {t('common.signIn')}
          </Anchor>
        </Group>
      </Paper>

      <Modal
        opened={successPopup}
        onClose={() => setSuccessPopup(false)}
        title={
          <Text fw={600} size="lg" c="blue">
            {t('signUp.verifyEmail')}
          </Text>
        }
        centered
        radius="lg"
        size="md"
      >
        <Stack align="center" gap="md" py="md">
          <img src={Logo} alt="Email" className={styles.emailImg} />
          <Text ta="center" size="lg">
            <Trans
              i18nKey="signUp.emailNotification"
              components={{ b: <Text span fw={700} /> }}
              values={{ email: emailValue }}
            />
          </Text>
          <Group gap="xs">
            <Text size="sm" c="dimmed">
              {t('signUp.didNotReceiveEmail')}
            </Text>
            <Anchor size="sm" fw={600} onClick={handleResend} c="blue">
              {t('signUp.resendVerificationLink')}
            </Anchor>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};

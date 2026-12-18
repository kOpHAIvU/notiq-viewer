import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { AUTH_ERROR_CODE } from '~/constants/authErrors';
import { loginWithGoogle, register } from '~/services/graphServices';
import { isValidEmail, isValidPassword } from '~/utils/validation';

const REQUIRED_ERROR_KEY = 'validation.required';

export function useSignUp() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [acceptStatus, setAcceptStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fullNameError, setFullNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [rePasswordError, setRePasswordError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const resetGoogleError = useCallback(() => {
    setGoogleError('');
  }, []);

  const validateForm = useCallback(() => {
    let hasError = false;

    if (!fullName.trim()) {
      setFullNameError(t(REQUIRED_ERROR_KEY));
      hasError = true;
    } else {
      setFullNameError('');
    }

    if (!emailValue) {
      setEmailError(t(REQUIRED_ERROR_KEY));
      hasError = true;
    } else if (!isValidEmail(emailValue)) {
      setEmailError(t('validation.invalidEmail'));
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError(t(REQUIRED_ERROR_KEY));
      hasError = true;
    } else if (!isValidPassword(password)) {
      setPasswordError(t('validation.invalidPassword'));
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (!rePassword) {
      setRePasswordError(t(REQUIRED_ERROR_KEY));
      hasError = true;
    } else if (rePassword !== password) {
      setRePasswordError(t('validation.passwordMismatch'));
      hasError = true;
    } else {
      setRePasswordError('');
    }

    return !hasError;
  }, [emailValue, fullName, password, rePassword, t]);

  const submit = useCallback(async () => {
    if (!validateForm()) return;

    resetGoogleError();
    setIsLoading(true);
    try {
      const result = await register(fullName, emailValue, password);
      if (result.success) {
        await Promise.resolve(navigate('/'));
      } else if (result.code === AUTH_ERROR_CODE.USED_EMAIL) {
        setEmailError(t('validation.emailAlreadyRegistered'));
      } else {
        setGoogleError(result.message ?? t('signUp.defaultError'));
      }
    } finally {
      setIsLoading(false);
    }
  }, [emailValue, fullName, navigate, password, resetGoogleError, t, validateForm]);

  const handleGoogleSuccess = useCallback(
    async (idToken: string) => {
      resetGoogleError();
      setGoogleLoading(true);

      try {
        const result = await loginWithGoogle(idToken);
        if (result.success) {
          await Promise.resolve(navigate('/'));
        } else {
          setGoogleError(
            result.code === AUTH_ERROR_CODE.EMAIL_PASSWORD_ONLY_ACCOUNT
              ? t('signIn.emailPasswordAccountError')
              : result.message ?? t('signIn.defaultError'),
          );
        }
      } finally {
        setGoogleLoading(false);
      }
    },
    [navigate, resetGoogleError, t],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !acceptStatus) return;

      event.preventDefault();
      submit().catch(() => undefined);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [acceptStatus, submit]);

  return {
    values: {
      fullName,
      email: emailValue,
      password,
      confirmPassword: rePassword,
      acceptStatus,
    },
    fieldErrors: {
      fullName: fullNameError,
      email: emailError,
      password: passwordError,
      confirmPassword: rePasswordError,
    },
    ui: {
      isLoading,
      googleLoading,
      googleError,
    },
    actions: {
      setFullName,
      setEmailValue,
      setPassword,
      setConfirmPassword: setRePassword,
      setAcceptStatus,
      submit,
      handleGoogleSuccess,
      handleGoogleFailure: () => setGoogleLoading(false),
      clearGoogleError: resetGoogleError,
    },
  };
}

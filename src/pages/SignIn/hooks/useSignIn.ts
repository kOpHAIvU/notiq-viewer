import { useCallback, useEffect, useState } from 'react';
import { AppTFunction } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { AUTH_ERROR_CODE, AUTH_VIEW_ERROR_KEY } from '~/constants/authErrors';
import { ROUTERS } from '~/constants/routers';
import { login, loginWithGoogle } from '~/services/graphServices';
import { getAlertKey } from '~/utils/alertKey';
import { isValidEmail, isValidPassword } from '~/utils/validation';

import { useTranslation } from '../../../hooks/useTranslation';

const DEFAULT_GOOGLE_ERROR_KEY = 'signIn.defaultError';

function resolveGoogleErrorMessage(error: unknown, t: AppTFunction): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  return t(DEFAULT_GOOGLE_ERROR_KEY);
}

function getSignInErrorMessage(
  code: number | string | undefined,
  message: string | undefined,
  t: AppTFunction,
): string {
  if (code === AUTH_ERROR_CODE.USER_NOT_FOUND) return t('signIn.userNotFoundError');
  if (code === AUTH_ERROR_CODE.INVALID_PASSWORD) return t('signIn.invalidPasswordError');
  return message || t(DEFAULT_GOOGLE_ERROR_KEY);
}

export function useSignIn() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [alertErrorKey, setAlertErrorKey] = useState<string | undefined>(undefined);
  const [googleError, setGoogleError] = useState('');

  const resetTransientErrors = useCallback(() => {
    setAlertErrorKey(undefined);
    setGoogleError('');
  }, []);

  const validateForm = useCallback(() => {
    let hasError = false;

    if (!emailValue) {
      setEmailError(t('validation.required'));
      hasError = true;
    } else if (!isValidEmail(emailValue)) {
      setEmailError(t('validation.invalidEmail'));
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!passwordValue) {
      setPasswordError(t('validation.required'));
      hasError = true;
    } else if (!isValidPassword(passwordValue)) {
      setPasswordError(t('validation.invalidPassword'));
      hasError = true;
    } else {
      setPasswordError('');
    }

    return !hasError;
  }, [emailValue, passwordValue, t]);

  const submit = useCallback(async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await login(emailValue, passwordValue);
      if (result.success) {
        await navigate(ROUTERS.HOME);
        return;
      }

      if (result.code === AUTH_ERROR_CODE.GOOGLE_ONLY_ACCOUNT) {
        setAlertErrorKey(AUTH_VIEW_ERROR_KEY.googleAccount);
      } else {
        setGoogleError(getSignInErrorMessage(result.code, result.message, t));
      }
    } catch {
      setAlertErrorKey(AUTH_VIEW_ERROR_KEY.default);
    } finally {
      setIsLoading(false);
    }
  }, [emailValue, navigate, passwordValue, t, validateForm]);

  const handleGoogleSuccess = useCallback(
    async (idToken: string) => {
      resetTransientErrors();
      setGoogleLoading(true);

      try {
        const result = await loginWithGoogle(idToken);
        if (result.success) {
          await navigate(ROUTERS.HOME);
          return;
        }

        if (result.code === AUTH_ERROR_CODE.EMAIL_PASSWORD_ONLY_ACCOUNT) {
          setAlertErrorKey(AUTH_VIEW_ERROR_KEY.emailPasswordAccount);
        } else {
          setGoogleError(result.message ?? t(DEFAULT_GOOGLE_ERROR_KEY));
        }
      } catch {
        setAlertErrorKey(AUTH_VIEW_ERROR_KEY.default);
      } finally {
        setGoogleLoading(false);
      }
    },
    [navigate, resetTransientErrors, t],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;

      event.preventDefault();
      submit().catch(() => undefined);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [submit]);

  return {
    values: {
      email: emailValue,
      password: passwordValue,
    },
    fieldErrors: {
      email: emailError,
      password: passwordError,
    },
    ui: {
      isLoading,
      googleLoading,
      googleError,
      alertTranslationKey: getAlertKey(alertErrorKey),
    },
    actions: {
      setEmailValue,
      setPasswordValue,
      submit,
      handleGoogleSuccess,
      handleGoogleFailure: (error?: unknown) => {
        setGoogleLoading(false);
        setGoogleError(resolveGoogleErrorMessage(error, t));
      },
      clearGoogleError: resetTransientErrors,
    },
  };
}

import { Button, Image } from '@mantine/core';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import GoogleLogo from '~/assets/google-logo.svg';
import { GOOGLE_SIGN_IN_SCRIPT_URL } from '~/constants/externalLinks';

import styles from './GoogleSignInButton.module.scss';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              type?: 'standard' | 'icon';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              width?: number;
            },
          ) => void;
          prompt: (momentListener?: (notification?: PromptMomentNotification) => void) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onSuccess: (idToken: string) => void | Promise<void>;
  onFailure?: (error: unknown) => void;
  disabled?: boolean;
}

interface PromptMomentNotification {
  isNotDisplayed?: () => boolean;
  isSkippedMoment?: () => boolean;
  getNotDisplayedReason?: () => string;
  getSkippedReason?: () => string;
}

const loadGoogleScript = (): Promise<void> => {
  if (document.querySelector(`script[src="${GOOGLE_SIGN_IN_SCRIPT_URL}"]`)) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GOOGLE_SIGN_IN_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
    document.head.appendChild(script);
  });
};

export function GoogleSignInButton({ onSuccess, onFailure, disabled = false }: GoogleSignInButtonProps) {
  const { t } = useTranslation();
  const [isReady, setIsReady] = useState(false);
  const clientId = import.meta.env.REACT_APP_GOOGLE_CLIENT_ID ?? '';

  const handleCredential = useCallback(
    (response: { credential: string }) => {
      Promise.resolve(onSuccess(response.credential)).catch((err) => {
        onFailure?.(err);
      });
    },
    [onFailure, onSuccess],
  );

  useEffect(() => {
    if (!clientId) {
      onFailure?.(new Error(t('googleSignIn.missingClientId')));
      return undefined;
    }

    let mounted = true;
    loadGoogleScript()
      .then(() => {
        if (!mounted || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredential,
          auto_select: false,
        });
        setIsReady(true);
      })
      .catch((scriptError) => {
        if (!mounted) return;

        onFailure?.(scriptError);
      });

    return () => {
      mounted = false;
    };
  }, [clientId, handleCredential, onFailure, t]);

  const handleClick = () => {
    if (!isReady || !window.google?.accounts?.id) {
      onFailure?.(new Error(t('googleSignIn.unavailable')));
      return;
    }

    window.google.accounts.id.prompt((notification?: PromptMomentNotification) => {
      if (notification?.isNotDisplayed?.()) {
        const reason = notification.getNotDisplayedReason?.() ?? 'unknown';
        onFailure?.(new Error(`Google Sign-In prompt not displayed (${reason})`));
        return;
      }

      if (notification?.isSkippedMoment?.()) {
        const reason = notification.getSkippedReason?.() ?? 'unknown';
        onFailure?.(new Error(`Google Sign-In prompt skipped (${reason})`));
      }
    });
  };

  return (
    <Button
      fullWidth
      size="xl"
      radius="md"
      variant="default"
      onClick={handleClick}
      disabled={disabled || !isReady}
      classNames={{ root: styles.googleBtn, label: styles.googleBtnLabel }}
    >
      <Image src={GoogleLogo} alt={t('accessibility.googleLogo')} width={24} height={24} />
      {t('signIn.continueWithGoogle')}
    </Button>
  );
}

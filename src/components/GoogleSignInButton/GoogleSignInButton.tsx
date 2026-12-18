'use client';

import { Button } from '@vulh/dsys';
import Image from 'next/image';
import { useEffect, useEffectEvent, useState } from 'react';

import { GOOGLE_SIGN_IN_SCRIPT_URL } from '~/constants/externalLinks';
import { IMAGES } from '~/constants/images';
import { GOOGLE_CLIENT_ID } from '~/constants/urls';
import { useTranslation } from '~/hooks/useTranslation';

import type { PromptMomentNotification } from './google-identity';

interface GoogleSignInButtonProps {
  onSuccess: (idToken: string) => void | Promise<void>;
  onFailure?: (error: unknown) => void;
  disabled?: boolean;
  loading?: boolean;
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

/** "Continue with Google": loads Google Identity Services and hands the ID token to `onSuccess`. */
export function GoogleSignInButton({
  onSuccess,
  onFailure,
  disabled = false,
  loading = false,
}: GoogleSignInButtonProps) {
  const { t } = useTranslation();
  const [isReady, setIsReady] = useState(false);

  // Effect events always see the latest callbacks, so the script loads once however often the parent re-renders.
  const handleCredential = useEffectEvent((response: { credential: string }) => {
    Promise.resolve(onSuccess(response.credential)).catch((err: unknown) => onFailure?.(err));
  });
  const reportFailure = useEffectEvent((error: unknown) => onFailure?.(error));

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      reportFailure(new Error(t('googleSignIn.missingClientId')));
      return undefined;
    }

    let mounted = true;
    loadGoogleScript()
      .then(() => {
        if (!mounted || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => handleCredential(response),
          auto_select: false,
        });
        setIsReady(true);
      })
      .catch((scriptError: unknown) => {
        if (mounted) reportFailure(scriptError);
      });

    return () => {
      mounted = false;
    };
  }, [t]);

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
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      onClick={handleClick}
      disabled={disabled || !isReady}
      loading={loading}
    >
      {!loading && <Image src={IMAGES.googleLogo} alt="" width={18} height={18} unoptimized />}
      {t('signIn.continueWithGoogle')}
    </Button>
  );
}

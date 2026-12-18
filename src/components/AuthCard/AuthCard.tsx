'use client';

import {
  Alert,
  AlertDescription,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@vulh/dsys';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { GoogleSignInButton } from '~/components/GoogleSignInButton';
import { IMAGES } from '~/constants/images';
import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

interface AuthCardProps {
  title: string;
  description: string;
  /** Account-type hint, e.g. "this email uses Google sign-in". Shown as a warning. */
  notice?: string | null;
  /** Request failure. Shown as an error. */
  error?: string | null;
  googleLoading: boolean;
  disabled: boolean;
  onGoogleSuccess: (idToken: string) => void | Promise<void>;
  onGoogleFailure: (error?: unknown) => void;
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  /** The email/password form. */
  children: ReactNode;
}

/** Shared frame of the sign-in and sign-up pages: logo, title, alerts, Google button, "or" divider, form, footer. */
export function AuthCard({
  title,
  description,
  notice,
  error,
  googleLoading,
  disabled,
  onGoogleSuccess,
  onGoogleFailure,
  footerText,
  footerLinkLabel,
  footerHref,
  children,
}: AuthCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="w-full gap-6 py-8 shadow-sm">
      <CardHeader className="items-center px-8 text-center">
        <Link href={ROUTERS.HOME} className="mb-2 rounded-md" aria-label={t('accessibility.goHome')}>
          <Image src={IMAGES.logo} alt="" width={48} height={48} unoptimized preload />
        </Link>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 px-8">
        {notice && (
          <Alert variant="warning">
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <GoogleSignInButton
          loading={googleLoading}
          disabled={disabled}
          onSuccess={onGoogleSuccess}
          onFailure={onGoogleFailure}
        />

        <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
          <span className="h-px flex-1 bg-border" />
          {t('common.or')}
          <span className="h-px flex-1 bg-border" />
        </div>

        {children}
      </CardContent>

      <CardFooter className="justify-center gap-1 px-8 text-sm text-muted-foreground">
        {footerText}
        <Link href={footerHref} className="font-medium text-foreground underline-offset-4 hover:underline">
          {footerLinkLabel}
        </Link>
      </CardFooter>
    </Card>
  );
}

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { THEME_INIT_SCRIPT } from '~/constants/theme';
import { AppProviders } from '~/providers/AppProviders';

import './globals.css';

export const metadata: Metadata = {
  title: 'Notiq',
  description: 'Notiq: sign in to your account.',
  icons: { icon: '/favicon.ico', apple: '/logo192.png' },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets the `dark` class and color-scheme on <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        {}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

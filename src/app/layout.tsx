import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { THEME_INIT_SCRIPT } from '~/constants/theme';
import { AppProviders } from '~/providers/AppProviders';

import './globals.css';

// No title here: each route sets its own. Next's would win over the <title> PageView renders for the open page.
export const metadata: Metadata = {
  description: 'Notiq: sign in to your account.',
  icons: { icon: '/favicon.ico', apple: '/logo192.png' },
  manifest: '/manifest.json',
};

/** The on-screen keyboard makes the page shorter, so the editor's toolbar stays above it. */
export const viewport: Viewport = { interactiveWidget: 'resizes-content' };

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

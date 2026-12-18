import type { Metadata } from 'next';

import { SignIn } from '~/views/SignIn';

export const metadata: Metadata = { title: 'Sign in · Notiq' };

export default function SignInPage() {
  return <SignIn />;
}

import type { Metadata } from 'next';

import { SignUp } from '~/views/SignUp';

export const metadata: Metadata = { title: 'Sign up · Notiq' };

export default function SignUpPage() {
  return <SignUp />;
}

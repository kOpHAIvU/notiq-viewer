import { SIGN_IN_ALERT_TRANSLATION_KEY } from '~/constants/authErrors';

export function getAlertKey(errorKey?: string | null): string | null {
  if (!errorKey) return null;

  return SIGN_IN_ALERT_TRANSLATION_KEY[errorKey as keyof typeof SIGN_IN_ALERT_TRANSLATION_KEY] ?? null;
}

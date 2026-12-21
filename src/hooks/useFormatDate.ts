import { useCallback } from 'react';
import { useTranslation as useI18next } from 'react-i18next';

/** "Dec 20, 2026" in the app's language. */
export function useFormatDate() {
  const { language } = useI18next().i18n;
  return useCallback(
    (date: string) => new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(new Date(date)),
    [language],
  );
}

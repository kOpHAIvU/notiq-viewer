import { useMemo } from 'react';
import { useTranslation as useTranslationI18 } from 'react-i18next';

export const useTranslation = () => {
  const { t: i18nT } = useTranslationI18('translation');
  const t = useMemo(
    () => (key: string, options?: Record<string, unknown>) => i18nT(key, options),
    [i18nT]
  );

  return useMemo(() => ({ t }), [t]);
};

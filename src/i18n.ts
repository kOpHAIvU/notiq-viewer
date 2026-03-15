import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { LANGUAGES, PLURAL_CATEGORY } from './constants/language';
import { getLanguage } from './utils/getLanguage';

const language = getLanguage();

fetch(`/i18n/translation-${language}.json`)
  .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Failed to load translation-${language}.json`))))
  .then((translation) => {
    // eslint-disable-next-line no-void
    void i18n
      .use(initReactI18next)
      .init({
        lng: language,
        compatibilityJSON: 'v4',
        interpolation: { escapeValue: false },
        resources: { [language]: { translation: translation as unknown as Record<string, string> } },
      })
      .then(() => {
        const { pluralResolver } = i18n.services as unknown as { pluralResolver: { getSuffix: (lng: string, count: number, options?: { ordinal?: boolean }) => string } };
        if (pluralResolver && typeof pluralResolver.getSuffix === 'function') {
          const originalGetSuffix = pluralResolver.getSuffix.bind(pluralResolver);
          pluralResolver.getSuffix = (lng: string, count: number, options?: { ordinal?: boolean }) => {
            if (lng === LANGUAGES.VI) {
              const suffix = count === 1 ? PLURAL_CATEGORY.ONE : PLURAL_CATEGORY.OTHER;
              return `_${suffix}`;
            }
            return originalGetSuffix(lng, count, options);
          };
        }
      });
  })
  .catch(() => {
    i18n.use(initReactI18next).init({
      lng: language,
      compatibilityJSON: 'v4',
      interpolation: { escapeValue: false },
      resources: { [language]: { translation: {} } },
    });
  });

export default i18n;

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { LANGUAGES, PLURAL_CATEGORY } from '~/constants/language';
import { getLanguage } from '~/utils/getLanguage';

import { loadTranslation } from './loadTranslation';

const language = getLanguage();

function patchPluralResolver() {
  const { pluralResolver } = i18n.services as unknown as {
    pluralResolver?: {
      getSuffix: (lng: string, count: number, options?: { ordinal?: boolean }) => string;
    };
  };

  if (!pluralResolver || typeof pluralResolver.getSuffix !== 'function') {
    return;
  }

  const originalGetSuffix = pluralResolver.getSuffix.bind(pluralResolver);
  pluralResolver.getSuffix = (lng: string, count: number, options?: { ordinal?: boolean }) => {
    if (lng === LANGUAGES.VI) {
      const suffix = count === 1 ? PLURAL_CATEGORY.ONE : PLURAL_CATEGORY.OTHER;
      return `_${suffix}`;
    }

    return originalGetSuffix(lng, count, options);
  };
}

function initI18n(resources: Record<string, string>) {
  return i18n.use(initReactI18next).init({
    lng: language,
    compatibilityJSON: 'v4',
    interpolation: { escapeValue: false },
    resources: { [language]: { translation: resources } },
  });
}

loadTranslation(language)
  .then((translation) => initI18n(translation))
  .then(() => {
    patchPluralResolver();
  })
  .catch(() =>
    i18n.use(initReactI18next).init({
      lng: language,
      compatibilityJSON: 'v4',
      interpolation: { escapeValue: false },
      resources: { [language]: { translation: {} } },
    }),
  );

export default i18n;

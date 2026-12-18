import { LANGUAGES } from '~/constants/language';

const LANGUAGE_STORAGE_KEY = 'app_language';

const isSupportedLanguage = (language: string | null): language is LANGUAGES =>
  Object.values(LANGUAGES).includes(language as LANGUAGES);

const getLanguageFromBrowser = (): string => (window.navigator.language || 'en').slice(0, 2);

/** The language the user picked last (localStorage), else the browser's, else English. */
export const getLanguage = (): LANGUAGES => {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (isSupportedLanguage(stored)) return stored;

  const fromBrowser = getLanguageFromBrowser();
  return isSupportedLanguage(fromBrowser) ? fromBrowser : LANGUAGES.EN;
};

export const setStoredLanguage = (language: LANGUAGES): void => {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
};

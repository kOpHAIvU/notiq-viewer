import { LANGUAGES } from '../constants/language';

const LANGUAGE_STORAGE_KEY = 'app_language';

export const getLanguageFromUrl = (): string => {
  const path = window.location.pathname;
  const languageRegex = /^\/([a-z]{2})\/.*$/;
  const languageRegexWithoutSlash = /^\/([a-z]{2})$/;
  const result = path.match(languageRegex) || path.match(languageRegexWithoutSlash);
  const language = result ? result[1] : '';
  const isSupportedLanguage = Object.values(LANGUAGES).includes(language as LANGUAGES);
  return isSupportedLanguage ? language : '';
};

const getFullLanguageFromBrowser = (): string =>
  window.navigator.language || (window.navigator as Navigator & { userLanguage?: string }).userLanguage || 'en';

const getLanguageFromBrowser = (): string => getFullLanguageFromBrowser().slice(0, 2);

export const getLanguage = (): LANGUAGES => {
  const languageFromUrl = getLanguageFromUrl();
  const languageFromStorage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  const languageFromBrowser = getLanguageFromBrowser();
  const language = languageFromStorage || languageFromUrl || languageFromBrowser;
  const isSupportedLanguage = Object.values(LANGUAGES).includes(language as LANGUAGES);
  return (isSupportedLanguage ? language : LANGUAGES.EN) as LANGUAGES;
};

export const setStoredLanguage = (language: LANGUAGES): void => {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
};

export const getUrlWithoutLanguage = (): string => {
  const path = window.location.pathname;
  return path.substring(3) || '/';
};

export const getPathnameWithoutLanguage = (): string => {
  const language = getLanguageFromUrl();
  if (!language) return window.location.pathname;
  return getUrlWithoutLanguage();
};

export const getFullPathWithPresetLang = (path: string): string => {
  const currentLanguage = getLanguageFromUrl();
  if (!currentLanguage) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `/${currentLanguage}${normalizedPath}`;
};

export const getPathForLanguage = (path: string, language: LANGUAGES): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (language === LANGUAGES.EN) return normalizedPath;
  return `/${language}${normalizedPath}`;
};

export const switchLanguage = (language: LANGUAGES): void => {
  setStoredLanguage(language);
  const pathWithoutLang = getPathnameWithoutLanguage() || '/';
  const newPath = getPathForLanguage(pathWithoutLang, language);
  window.location.href = `${window.location.origin}${newPath}${window.location.search}${window.location.hash}`;
};

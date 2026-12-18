import 'react-i18next';
import type { i18n } from 'i18next';

declare module 'react-i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: {
        [key: string]: string;
      };
    };
  }

  type AppTFunction = (key: string, options?: Record<string, unknown>) => string;

  interface UseTranslationResponse {
    t: AppTFunction;
    i18n: i18n;
    ready: boolean;
  }

  function useTranslation(ns?: 'translation'): UseTranslationResponse;
}

export {};

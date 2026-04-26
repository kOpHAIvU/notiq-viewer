export enum LANGUAGES {
  EN = 'en',
  VI = 'vi',
}

export const LANGUAGE_TEXT: Record<LANGUAGES, string> = {
  [LANGUAGES.EN]: 'English',
  [LANGUAGES.VI]: 'Việt Nam',
};

export const PLURAL_CATEGORY = {
  ONE: 'one',
  OTHER: 'other',
} as const;

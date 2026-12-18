'use client';

import { faGlobe } from '@fortawesome/free-solid-svg-icons';
import { Icon, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@vulh/dsys';
import { useTranslation as useI18next } from 'react-i18next';

import { LANGUAGE_TEXT, LANGUAGES } from '~/constants/language';
import { useTranslation } from '~/hooks/useTranslation';
import { changeLanguage } from '~/localization';

/** English / Tiếng Việt switch. Changes language in place and remembers the choice. */
export function LanguageSelect() {
  const { t } = useTranslation();
  const { i18n } = useI18next();

  return (
    <Select
      value={i18n.language}
      onValueChange={(value) => {
        void changeLanguage(value as LANGUAGES);
      }}
    >
      <SelectTrigger size="sm" className="w-auto sm:w-36" aria-label={t('accessibility.language')}>
        <Icon icon={faGlobe} className="text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {Object.values(LANGUAGES).map((language) => (
          <SelectItem key={language} value={language}>
            {LANGUAGE_TEXT[language]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

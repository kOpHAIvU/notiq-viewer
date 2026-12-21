import { useTranslation } from 'react-i18next';

import { formatFileSize } from '~/utils/fileSize';

/** Formats file sizes in the user's language. */
export function useFileSize() {
  const { i18n } = useTranslation();
  return (bytes: number) => formatFileSize(bytes, i18n.language);
}

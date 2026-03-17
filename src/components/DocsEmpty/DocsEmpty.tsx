import { faArrowUpFromBracket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Stack, Text } from '@mantine/core';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './DocsEmpty.module.scss';

interface DocsEmptyProps {
  handleLocalClick: () => void;
  handleDriveClick: () => void;
}

export function DocsEmpty({ handleLocalClick, handleDriveClick }: DocsEmptyProps) {
  const { t } = useTranslation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.wrapper}>
      <Stack align="center" gap="lg">
        <img alt={t('accessibility.noDocumentsIllustration')} className={styles.illustration} />
        <Stack align="center" gap="xs">
          <Text className={styles.title}>{t('docsEmpty.noDocsFound')}</Text>
          <Text size="sm" c="dimmed" ta="center">
            {t('docsEmpty.uploadFirstPdf')}
          </Text>
        </Stack>
        <div style={{ position: 'relative' }}>
          <Button
            leftSection={<FontAwesomeIcon icon={faArrowUpFromBracket} />}
            size="md"
            radius="xl"
            className={styles.uploadBtn}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {t('docsEmpty.upload')}
          </Button>
          {dropdownOpen && (
            <div ref={dropdownRef} className={styles.dropdown}>
              <button
                type="button"
                className={styles.dropdownItem}
                onClick={() => {
                  handleLocalClick();
                  setDropdownOpen(false);
                }}
              >
                {t('docsEmpty.fromLocalFile')}
              </button>
              <button
                type="button"
                className={styles.dropdownItem}
                onClick={() => {
                  handleDriveClick();
                  setDropdownOpen(false);
                }}
              >
                {t('docsEmpty.fromGoogleDrive')}
              </button>
            </div>
          )}
        </div>
      </Stack>
    </div>
  );
}

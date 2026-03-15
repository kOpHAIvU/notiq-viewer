import { useTranslation } from 'react-i18next';
import { useState, useRef } from 'react';
import { Stack, Text, Button } from '@mantine/core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpFromBracket } from '@fortawesome/free-solid-svg-icons';
import styles from './DocsEmpty.module.scss';

export function DocsEmpty({
  handleLocalClick,
  handleDriveClick,
}: {
  handleLocalClick: () => void;
  handleDriveClick: () => void;
}) {
  const { t } = useTranslation('components/DocsEmpty');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.wrapper}>
      <Stack align="center" gap="lg">
        <img alt="No Documents" className={styles.illustration} />
        <Stack align="center" gap="xs">
          <Text className={styles.title}>{t('noDocsFound')}</Text>
          <Text size="sm" c="dimmed" ta="center">
            {t('Upload your first PDF to get started')}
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
            {t('upload')}
          </Button>
          {dropdownOpen && (
            <div ref={dropdownRef} className={styles.dropdown}>
              <div className={styles.dropdownItem} onClick={() => { handleLocalClick(); setDropdownOpen(false); }}>
                📁 {t('From local file')}
              </div>
              <div className={styles.dropdownItem} onClick={async () => { await handleDriveClick(); setDropdownOpen(false); }}>
                ☁️ {t('From Google Drive')}
              </div>
            </div>
          )}
        </div>
      </Stack>
    </div>
  );
}

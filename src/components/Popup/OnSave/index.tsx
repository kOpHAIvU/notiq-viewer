import { Notification, Loader, Group } from '@mantine/core';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './OnSave.module.scss';

export function OnSave() {
  const { t } = useTranslation('components/Popup/OnSave');
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : `${prev}.`));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.wrapper}>
      <Notification
        color="blue"
        radius="md"
        title={
          <Group gap="xs">
            <Loader size="xs" color="blue" type="dots" />
            {t('On saving')}
            {dots}
          </Group>
        }
        withCloseButton={false}
        className={styles.notification}
      />
    </div>
  );
}

import { Notification, Loader, Group } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import styles from './UploadProcess.module.scss';

export function UploadProcess() {
  const { t } = useTranslation('components/Popup/UploadProcess');

  return (
    <div className={styles.wrapper}>
      <Notification
        color="blue"
        radius="md"
        title={
          <Group gap="xs">
            <Loader size="xs" color="blue" />
            {t('On uploading')}...
          </Group>
        }
        withCloseButton={false}
        className={styles.notification}
      />
    </div>
  );
}

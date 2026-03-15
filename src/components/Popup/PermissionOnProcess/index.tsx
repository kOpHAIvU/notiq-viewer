import { Notification, Loader, Group, Progress } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import styles from './PermissionOnProcess.module.scss';

export function PermissionOnProcess({ saveProgress }: { saveProgress: number }) {
  const { t } = useTranslation('components/Popup/PermissionOnProcess');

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
      >
        <Progress value={saveProgress} color="blue" size="sm" radius="xl" mt="xs" animated />
      </Notification>
    </div>
  );
}

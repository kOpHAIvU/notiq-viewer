import { Notification } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import styles from './PermissionError.module.scss';

export function PermissionError({ setSaveError }: { setSaveError: Function }) {
  const { t } = useTranslation('components/Popup/PermissionError');

  return (
    <div className={styles.wrapper}>
      <Notification
        color="red"
        radius="md"
        title={t('Unable to update permissions')}
        onClose={() => setSaveError(false)}
        withCloseButton
        className={styles.notification}
      />
    </div>
  );
}

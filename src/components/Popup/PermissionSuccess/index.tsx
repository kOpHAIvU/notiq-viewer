import { Notification } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import styles from './PermissionSuccess.module.scss';

export function PermissionSuccess({ setSaveSuccess }: { setSaveSuccess: Function }) {
  const { t } = useTranslation('components/Popup/PermissionSuccess');

  return (
    <div className={styles.wrapper}>
      <Notification
        color="teal"
        radius="md"
        title={t('Permission updated successfully')}
        onClose={() => setSaveSuccess(false)}
        withCloseButton
        className={styles.notification}
      />
    </div>
  );
}

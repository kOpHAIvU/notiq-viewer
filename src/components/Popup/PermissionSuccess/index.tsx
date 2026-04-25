import { Notification } from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from './PermissionSuccess.module.scss';

export const PermissionSuccess = ({ setSaveSuccess }: { setSaveSuccess: () => void }) => {
  const { t } = useTranslation();

  return (
    <div className={styles.wrapper}>
      <Notification
        color="teal"
        radius="md"
        title={t('Permission updated successfully')}
        onClose={setSaveSuccess}
        withCloseButton
        className={styles.notification}
      />
    </div>
  );
};

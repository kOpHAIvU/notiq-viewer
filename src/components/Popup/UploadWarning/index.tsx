import { Notification } from '@mantine/core';
import { useTranslation } from 'react-i18next';

import styles from './UploadWarning.module.scss';

export function UploadWarning({ setWarningPopup, text }: { setWarningPopup: Function; text: string }) {
  const { t } = useTranslation('components/Popup/UploadWarning');

  return (
    <div className={styles.wrapper}>
      <Notification
        color="orange"
        radius="md"
        title={t('Cannot upload this file')}
        onClose={() => setWarningPopup(false)}
        withCloseButton
        className={styles.notification}
      >
        {text}
      </Notification>
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import { Notification } from '@mantine/core';
import styles from './UploadSucess.module.scss';

export function UploadSucess({ setSuccessPopup }: { setSuccessPopup: Function }) {
  const { t } = useTranslation('components/Popup/UploadSucess');

  return (
    <div className={styles.wrapper}>
      <Notification
        color="teal"
        radius="md"
        title={t('Uploaded successfully')}
        onClose={() => setSuccessPopup(false)}
        withCloseButton
        className={styles.notification}
      />
    </div>
  );
}

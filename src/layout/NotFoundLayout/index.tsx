import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Stack, Title, Text, Button } from '@mantine/core';
import styles from './NotFoundLayout.module.scss';

function NotFoundLayout() {
  const { t } = useTranslation('layout/NotFoundLayout');
  const navigate = useNavigate();

  return (
    <div className={styles.wrapper}>
      <div className={styles.bgCircle1} />
      <div className={styles.bgCircle2} />
      <Stack align="center" gap="sm" className={styles.content}>
        <Text className={styles.errorBadge}>{t('ERROR')}</Text>
        <Title className={styles.code404}>404</Title>
        <Text className={styles.message}>{t('Page not found')}</Text>
        <Text size="sm" c="dimmed" ta="center" maw={360}>
          {t("The page you're looking for doesn't exist or has been moved.")}
        </Text>
        <Button
          size="md"
          radius="xl"
          mt="md"
          onClick={() => navigate('/')}
          className={styles.homeBtn}
        >
          {t('Go To DashBoard')}
        </Button>
      </Stack>
    </div>
  );
}

export default NotFoundLayout;

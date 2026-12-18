import { Stack, Title, Text, Button } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';

import styles from './NotFoundLayout.module.scss';

const NotFoundLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.wrapper}>
      <div className={styles.bgCircle1} />
      <div className={styles.bgCircle2} />
      <Stack align="center" gap="sm" className={styles.content}>
        <Text className={styles.errorBadge}>{t('notFound.badge')}</Text>
        <Title className={styles.code404}>404</Title>
        <Text className={styles.message}>{t('notFound.title')}</Text>
        <Text size="sm" c="dimmed" ta="center" maw={360}>
          {t('notFound.message')}
        </Text>
        <Button size="md" radius="xl" mt="md" onClick={() => navigate(ROUTERS.HOME)} className={styles.homeBtn}>
          {t('notFound.goHome')}
        </Button>
      </Stack>
    </div>
  );
};

export default NotFoundLayout;

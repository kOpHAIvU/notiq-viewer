import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Stack, Text, Button, Center, ThemeIcon } from '@mantine/core';
import styles from './GuestDashboard.module.scss';

export function GuestDashboard() {
  const { t } = useTranslation('components/GuestDashboard');
  const navigate = useNavigate();

  return (
    <div className={styles.wrapper}>
      <Stack align="center" gap="lg">
        <div className={styles.iconWrap}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
            <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="#228BE6" opacity="0.3"/>
            <path d="M12 14C7.58172 14 4 16.6863 4 20V22H20V20C20 16.6863 16.4183 14 12 14Z" fill="#228BE6" opacity="0.3"/>
            <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="#1864AB" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M3 21C3 17.134 7.02944 14 12 14C16.9706 14 21 17.134 21 21" stroke="#1864AB" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>

        <Stack align="center" gap="xs">
          <Text className={styles.heading}>
            {t('Welcome to DI-PDF')}
          </Text>
          <Text size="md" c="dimmed" ta="center" maw={400}>
            {t('Please')}{' '}
            <Text span fw={700} c="blue">
              {t('Sign In')}
            </Text>{' '}
            {t('to experience more features')}...
          </Text>
        </Stack>

        <Button
          size="md"
          radius="xl"
          className={styles.signInBtn}
          onClick={() => navigate('/auth/signin')}
        >
          {t('Sign In')}
        </Button>
        <Button
          variant="subtle"
          size="sm"
          radius="xl"
          c="blue"
          onClick={() => navigate('/auth/signup')}
        >
          {t('Create an account')}
        </Button>
      </Stack>
    </div>
  );
}

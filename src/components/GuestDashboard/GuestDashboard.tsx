import { Button, Stack, Text } from '@mantine/core';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTERS } from '~/constants/routers';

import UserIcon from '../../assets/user.svg';

import styles from './GuestDashboard.module.scss';

export function GuestDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.wrapper}>
      <Stack align="center" gap="lg">
        <div className={styles.iconWrap}>
          <img src={UserIcon} alt={t('accessibility.userIllustration')} />
        </div>

        <Stack align="center" gap="xs">
          <Text className={styles.heading}>{t('guestDashboard.welcome')}</Text>
          <Text size="xl" c="dimmed" ta="center">
            <Trans i18nKey="guestDashboard.please" components={{ b: <Text span fw={700} c="blue" /> }} />
          </Text>
        </Stack>

        <Button size="lg" radius="xl" className={styles.signInBtn} onClick={() => navigate(ROUTERS.SIGN_IN)}>
          {t('common.signIn')}
        </Button>
        <Button variant="subtle" size="xl" radius="xl" c="blue" onClick={() => navigate(ROUTERS.SIGN_UP)}>
          {t('guestDashboard.createAnAccount')}
        </Button>
      </Stack>
    </div>
  );
}

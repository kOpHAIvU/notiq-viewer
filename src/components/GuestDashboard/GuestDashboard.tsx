import { Divider, Stack, Text, Anchor } from '@mantine/core';
import { motion } from 'framer-motion';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import UserIcon from '~/assets/plane-to-bull-eye.svg';
import { ROUTERS } from '~/constants/routers';

import styles from './GuestDashboard.module.scss';

const GuestDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.wrapper}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <Stack align="center" gap="lg">
          <div className={styles.iconWrap}>
            <img src={UserIcon} alt={t('accessibility.userIllustration')} />
          </div>

          <Stack align="center" gap="xs">
            <Text className={styles.heading}>
              <Trans i18nKey="guestDashboard.welcome" components={{ b: <Text span className={styles.headingApp} /> }} />
            </Text>

            <Text className={styles.subText} ta="center">
              <Trans
                i18nKey="guestDashboard.please"
                components={{
                  b: (
                    <Anchor
                      className={styles.subTextLink}
                      target="_blank"
                      underline="always"
                      onClick={() => navigate(ROUTERS.SIGN_IN)}
                    />
                  ),
                }}
              />
            </Text>
          </Stack>

          <div className={styles.divider}>
            <Divider
              className={styles.dividerLine}
              label={<Text size="lg">{t('common.or')}</Text>}
              labelPosition="center"
              my="md"
            />
          </div>

          <Anchor
            variant="subtle"
            size="xl"
            target="_blank"
            underline="always"
            className={styles.createAccountLink}
            onClick={() => navigate(ROUTERS.SIGN_UP)}
          >
            {t('guestDashboard.createAnAccount')}
          </Anchor>
        </Stack>
      </motion.div>
    </div>
  );
};

export default GuestDashboard;

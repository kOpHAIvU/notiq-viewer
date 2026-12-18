import { Image, Text, Button } from '@mantine/core';
import { PlusCircleIcon } from '@phosphor-icons/react';
import React from 'react';

import WritingWoman from '~/assets/writing-woman.svg';
import { GuestDashboard } from '~/components/GuestDashboard';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useTranslation } from '~/hooks/useTranslation';

import styles from './DashBoard.module.scss';

const DashBoard = () => {
  const { t } = useTranslation();
  const currentUser = useGetCurrentUser();

  if (!currentUser?.id) {
    return <GuestDashboard />;
  }

  return (
    <div className={styles.wrapper} >
      <Image className={styles.noAnswer} src={WritingWoman} alt="Writing Woman" />
      <Text className={styles.welcomeText}>{t('dashboard.welcome')}</Text>
      <Button
        classNames={{ root: styles.rootButton }}
        leftSection={<PlusCircleIcon size={20} />}
        size="xl"
        radius="lg"
      >
        <Text className={styles.buttonText}>{t('dashboard.createNote')}</Text>
      </Button>
    </div>
  );
};

export default DashBoard;

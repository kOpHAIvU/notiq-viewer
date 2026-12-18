import { Button, Image, Stack, Text } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import WritingWoman from '~/assets/writing-woman.svg';
import { GuestDashboard } from '~/components/GuestDashboard';
import { ROUTERS } from '~/constants/routers';
import { clearUser } from '~/features/user/userSlice';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useTranslation } from '~/hooks/useTranslation';
import { useAppDispatch } from '~/reduxStore/hooks';
import { clearAuth } from '~/services/graphServices';

import styles from './Home.module.scss';

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const currentUser = useGetCurrentUser();

  if (!currentUser?.id) {
    return <GuestDashboard />;
  }

  const handleSignOut = () => {
    clearAuth();
    dispatch(clearUser());
    void navigate(ROUTERS.SIGN_IN);
  };

  return (
    <div className={styles.wrapper}>
      <Image className={styles.illustration} src={WritingWoman} alt="" />
      <Stack align="center" gap="xs">
        <Text className={styles.welcomeText}>
          {t('home.welcome', { name: currentUser.fullName || currentUser.email })}
        </Text>
        <Text c="dimmed">{t('home.signedInAs', { email: currentUser.email })}</Text>
      </Stack>
      <Button size="lg" radius="md" variant="outline" color="dark" onClick={handleSignOut}>
        {t('home.signOut')}
      </Button>
    </div>
  );
};

export default Home;

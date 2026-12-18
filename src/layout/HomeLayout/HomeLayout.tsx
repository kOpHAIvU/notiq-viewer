import React, { useEffect, useState } from 'react';

import { Loading } from '~/components/Loading';
import { setUser } from '~/features/user/userSlice';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useAppDispatch } from '~/reduxStore/hooks';
import { getCurrentUser } from '~/services/graphServices';
import { getAuthorizedToken } from '~/utils/session';

import Header from '../../components/Header';

import styles from './HomeLayout.module.scss';

interface HomeLayoutProps {
  children: React.ReactNode;
}

const HomeLayout: React.FC<HomeLayoutProps> = ({ children }) => {
  const currentUser = useGetCurrentUser();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(() => !currentUser?.id && Boolean(getAuthorizedToken()));

  useEffect(() => {
    if (currentUser?.id || !getAuthorizedToken()) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    getCurrentUser()
      .then((user) => {
        if (!cancelled && user) dispatch(setUser(user));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, dispatch]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className={styles.wrapper}>
      <Header />
      <main className={styles.main}>{children}</main>
    </div>
  );
};

export default HomeLayout;

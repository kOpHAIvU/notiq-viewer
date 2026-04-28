import React, { useEffect, useState } from 'react';

import { LeftSideBar } from '~/components/LeftSideBar';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { DashboardSkeleton } from '~/pages/DashBoard/components/DashBoardSkeleton/DashBoardSkeleton';
import { useAppDispatch } from '~/reduxStore/hooks';

import Header from '../../components/Header';
import { AuthContext, ProfileType } from '../../contexts/AuthContext';
import { setUser } from '../../features/user/userSlice';
import { getCurrentUser } from '../../services/graphServices';

import styles from './DashBoardLayout.module.scss';

interface DashBoardLayoutProps {
  children: React.ReactNode;
}

const DashBoardLayout: React.FC<DashBoardLayoutProps> = ({ children }) => {
  const currentUser = useGetCurrentUser();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser?.id) {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      setLoading(true);
      const user = await getCurrentUser();

      if (user) {
        dispatch(setUser(user));
      }

      setLoading(false);
    };

    fetchUser();
  }, [currentUser?.id, dispatch]);

  if (loading) {
    return (
      <DashboardSkeleton />
    );
  }

  return (
    <AuthContext.Provider value={currentUser as ProfileType | null}>
      {currentUser?.id && <LeftSideBar />}
      <div className={styles.wrapper}>
        {!currentUser?.id && <Header />}
        <main className={`${styles.main} ${!currentUser?.id ? styles.withHeader : ''}`}>{children}</main>
      </div>
    </AuthContext.Provider>
  );
};

export default DashBoardLayout;

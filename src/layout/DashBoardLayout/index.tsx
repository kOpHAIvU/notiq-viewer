import classNames from 'classnames/bind';
import Cookies from 'js-cookie';
import React, { useEffect, useState } from 'react';

import Header from '../../components/Header';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { AuthContext, ProfileType } from '../../contexts/AuthContext';
import { getCurrentUser, Profile } from '../../services/graphServices';

import styles from './DashBoardLayout.module.scss';

const cx = classNames.bind(styles);

interface DashBoardLayoutProps {
  children: React.ReactNode;
}

const DashBoardLayout: React.FC<DashBoardLayoutProps> = ({ children }) => {
  const token = Cookies.get(AUTH_TOKEN_COOKIE);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!token) return;
    getCurrentUser()
      .then((data) => setProfile(data ?? null));
  }, [token]);

  return (
    <AuthContext.Provider value={profile as ProfileType | null}>
      <div className={cx('wrapper')}>
        <Header />
        <main className={cx('main')}>{children}</main>
      </div>
    </AuthContext.Provider>
  );
};

export default DashBoardLayout;

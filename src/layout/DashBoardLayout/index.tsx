import classNames from 'classnames/bind';
import Cookies from 'js-cookie';
import React, { createContext, useContext, useEffect, useState } from 'react';

import Header from '../../components/Header';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { getMe } from '../../services/graphServices';

import styles from './DashBoardLayout.module.scss';

const cx = classNames.bind(styles);

interface DashBoardLayoutProps {
  children: React.ReactNode;
}

export interface ProfileType {
  _id: string;
  gmail: string;
  fullName: string;
  avatar: string;
  accountType: string;
  isActive: boolean;
}

const AuthContext = createContext<ProfileType | null>(null);

export const useAuth = () => useContext(AuthContext);

const DashBoardLayout: React.FC<DashBoardLayoutProps> = ({ children }) => {
  const token = Cookies.get(AUTH_TOKEN_COOKIE);
  const [profile, setProfile] = useState<ProfileType | null>(null);

  useEffect(() => {
    if (!token) return;
    getMe()
      .then((data) => setProfile(data ?? null))
      .catch(() => {
        Cookies.remove(AUTH_TOKEN_COOKIE);
      });
  }, [token]);

  return (
    <AuthContext.Provider value={profile}>
      <div className={cx('wrapper')}>
        <Header />
        <main className={cx('main')}>{children}</main>
      </div>
    </AuthContext.Provider>
  );
};

export default DashBoardLayout;

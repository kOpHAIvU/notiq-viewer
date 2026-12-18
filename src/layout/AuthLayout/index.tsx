import Cookies from 'js-cookie';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTERS } from '~/constants/routers';

import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';

import styles from './AuthLayout.module.scss';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const token = Cookies.get(AUTH_TOKEN_COOKIE);

  useEffect(() => {
    if (token) {
      void navigate(ROUTERS.HOME);
    }
  }, [token, navigate]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.bgDecor1} />
      <div className={styles.bgDecor2} />
      <div className={styles.bgDecor3} />
      <main className={styles.main}>{children}</main>
    </div>
  );
};

export default AuthLayout;

import React, { useEffect } from 'react';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import styles from './AuthLayout.module.scss';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const token = Cookies.get('DITokens');

  useEffect(() => {
    if (token) navigate('/');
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

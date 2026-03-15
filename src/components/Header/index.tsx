import { Group, Text, Avatar, Menu, Button, Select } from '@mantine/core';
import Cookies from 'js-cookie';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Logo from '../../assets/logo.svg';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { LANGUAGES } from '../../constants/language';
import { useAuth } from '../../layout/DashBoardLayout';
import { clearAuth } from '../../services/graphServices';
import { getLanguage, switchLanguage } from '../../utils/getLanguage';

import styles from './Header.module.scss';

function Header() {
  const { t } = useTranslation();
  const [token, setToken] = useState<string | undefined>(Cookies.get(AUTH_TOKEN_COOKIE));
  const profile = useAuth();
  const navigate = useNavigate();
  const [langValue] = useState<string>(getLanguage());

  const handleLangChange = (val: string | null) => {
    if (!val || val === langValue) return;
    switchLanguage(val as LANGUAGES);
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/');
    window.location.reload();
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get(AUTH_TOKEN_COOKIE);
      setToken((prev) => (prev !== currentToken ? currentToken : prev));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Group gap="sm" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img src={Logo} alt="DI-PDF Logo" className={styles.logo} />
          <Text fw={700} size="xl" c="white" className={styles.brand}>
            DI-PDF
          </Text>
        </Group>

        <Group gap="md">
          <Select
            data={Object.values(LANGUAGES).map((lang) => ({ value: lang, label: lang.toUpperCase() }))}
            value={langValue}
            onChange={handleLangChange}
            size="lg"
            radius="md"
            w={100}
            allowDeselect={false}
            classNames={{ input: styles.langSelect }}
          />

          {token === undefined ? (
            <Group gap="md">
              <Button
                variant="outline"
                color="white"
                size="lg"
                radius="md"
                onClick={() => navigate('/auth/signin')}
                className={styles.authBtn}
              >
                {t('common.signIn')}
              </Button>
              <Button
                variant="filled"
                color="white"
                size="lg"
                radius="md"
                onClick={() => navigate('/auth/signup')}
                className={styles.signUpBtn}
              >
                {t('common.signUp')}
              </Button>
            </Group>
          ) : (
            <Group gap="sm">
              <Text size="sm" c="white" className={styles.greeting} lineClamp={1}>
                {t('header.Good day')}, <strong>{profile?.fullName}</strong>
              </Text>
              <Menu shadow="md" width={160} position="bottom-end" radius="md">
                <Menu.Target>
                  <Avatar
                    src={
                      profile?.avatar?.trim()
                        ? profile.avatar
                        : 'https://i.pinimg.com/736x/5e/e0/82/5ee082781b8c41406a2a50a0f32d6aa6.jpg'
                    }
                    alt="Avatar"
                    radius="xl"
                    size="md"
                    style={{ cursor: 'pointer', border: '2px solid rgba(255,255,255,0.5)' }}
                  />
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>{profile?.fullName}</Menu.Label>
                  <Menu.Divider />
                  <Menu.Item color="red" onClick={handleLogout}>
                    {t('header.Logout')}
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Group>
          )}
        </Group>
      </div>
    </header>
  );
}

export default Header;

import { Avatar, Button, Group, Menu, Select, Text } from '@mantine/core';
import { CaretDown } from '@phosphor-icons/react';
import Cookies from 'js-cookie';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTERS } from '~/constants/routers';

import Logo from '../../assets/logo.svg';
import { DEFAULT_AVATAR } from '../../constants/assets';
import { AUTH_TOKEN_COOKIE } from '../../constants/authConstant';
import { LANGUAGE_TEXT, LANGUAGES } from '../../constants/language';
import { useAuth } from '../../hooks/useAuth';
import { clearAuth } from '../../services/graphServices';
import { getLanguage, switchLanguage } from '../../utils/getLanguage';

import styles from './Header.module.scss';

function Header() {
  const { t } = useTranslation();
  const [token, setToken] = useState(Cookies.get(AUTH_TOKEN_COOKIE));
  const profile = useAuth();
  const navigate = useNavigate();
  const [langValue] = useState<string>(getLanguage());

  const handleLangChange = (value: string | null) => {
    if (!value || value === langValue) return;
    switchLanguage(value as LANGUAGES);
  };

  const handleLogout = () => {
    clearAuth();
    navigate(ROUTERS.HOME);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get(AUTH_TOKEN_COOKIE);
      setToken((previousToken) => (previousToken !== currentToken ? currentToken : previousToken));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Group gap="sm" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img src={Logo} alt={t('accessibility.logo')} className={styles.logo} />
          <Text fw={700} size="xl" className={styles.brand}>
            {t('app.brand')}
          </Text>
        </Group>

        <Group gap="md">
          <Select
            data={Object.values(LANGUAGES).map((language) => ({ value: language, label: LANGUAGE_TEXT[language] }))}
            value={langValue}
            onChange={handleLangChange}
            size="lg"
            radius="md"
            w={200}
            allowDeselect={false}
            rightSection={<CaretDown size={16} />}
            classNames={{ input: styles.langSelect }}
          />

          {token === undefined ? (
            <Group gap="md">
              <Button
                variant="outline"
                color="dark"
                size="lg"
                radius="md"
                onClick={() => navigate('/auth/signin')}
                className={styles.authBtn}
              >
                {t('common.signIn')}
              </Button>
              <Button
                variant="filled"
                color="dark"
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
              <Text size="sm" className={styles.greeting} lineClamp={1}>
                {t('header.greeting')}, <strong>{profile?.fullName}</strong>
              </Text>
              <Menu shadow="md" width={160} position="bottom-end" radius="md">
                <Menu.Target>
                  <Avatar
                    src={profile?.avatar?.trim() ? profile.avatar : DEFAULT_AVATAR}
                    alt={t('accessibility.avatar')}
                    radius="xl"
                    size="md"
                    style={{ cursor: 'pointer', border: '1px solid var(--app-border)' }}
                  />
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>{profile?.fullName}</Menu.Label>
                  <Menu.Item onClick={() => navigate('/settings/profile')}>{t('header.profile')}</Menu.Item>
                  <Menu.Item onClick={() => navigate('/settings/billing')}>{t('header.billing')}</Menu.Item>
                  <Menu.Divider />
                  <Menu.Item color="red" onClick={handleLogout}>
                    {t('header.logout')}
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

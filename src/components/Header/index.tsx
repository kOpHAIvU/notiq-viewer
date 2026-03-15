import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import {
  Group,
  Text,
  Avatar,
  Menu,
  Button,
  Select,
} from '@mantine/core';
import { useAuth } from '../../layout/DashBoardLayout';
import i18n from '../../i18n';
import { useTranslation } from 'react-i18next';
import styles from './Header.module.scss';

const languages = [
  { value: 'en', label: 'EN' },
  { value: 'vi', label: 'VI' },
];

function Header() {
  const { t } = useTranslation('components/Header');
  const [token, setToken] = useState<string | undefined>(Cookies.get('DITokens'));
  const profile = useAuth();
  const navigate = useNavigate();
  const [langValue, setLangValue] = useState(i18n.language?.slice(0, 2) || 'en');

  const handleLangChange = (val: string | null) => {
    if (!val) return;
    setLangValue(val);
    i18n.changeLanguage(val);
  };

  const handleLogout = () => {
    Cookies.remove('DITokens');
    navigate('/');
    window.location.reload();
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get('DITokens');
      setToken((prev) => (prev !== currentToken ? currentToken : prev));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Group gap="sm" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img alt="DI-PDF Logo" className={styles.logo} />
          <Text fw={700} size="xl" c="white" className={styles.brand}>
            DI-PDF
          </Text>
        </Group>

        <Group gap="md">
          <Select
            data={languages}
            value={langValue}
            onChange={handleLangChange}
            size="sm"
            radius="md"
            w={80}
            allowDeselect={false}
            classNames={{ input: styles.langSelect }}
          />

          {token === undefined ? (
            <Group gap="xs">
              <Button
                variant="subtle"
                color="white"
                size="sm"
                radius="md"
                onClick={() => navigate('/auth/signin')}
                className={styles.authBtn}
              >
                {t('Sign in')}
              </Button>
              <Button
                variant="filled"
                color="white"
                size="sm"
                radius="md"
                onClick={() => navigate('/auth/signup')}
                className={styles.signUpBtn}
              >
                {t('Sign up')}
              </Button>
            </Group>
          ) : (
            <Group gap="sm">
              <Text size="sm" c="white" className={styles.greeting} lineClamp={1}>
                {t('Good day')}, <strong>{profile?.fullName}</strong>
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
                  <Menu.Item
                    color="red"
                    onClick={handleLogout}
                  >
                    {t('Logout')}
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

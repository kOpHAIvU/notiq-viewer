import { Button, Center, Stack, Text } from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { DEFAULT_AVATAR } from '../../constants/assets';

export function NoPermission() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Center style={{ minHeight: '100%', padding: '40px' }}>
      <Stack align="center" gap="lg" maw={480}>
        <img
          src={DEFAULT_AVATAR}
          alt={t('accessibility.noPermissionIllustration')}
          style={{ width: 200, height: 200, objectFit: 'cover', borderRadius: '50%', border: '4px solid #d0ebff' }}
        />
        <Stack align="center" gap="xs">
          <Text fw={700} style={{ fontSize: '2.8rem', color: '#1864AB' }}>
            {t('noPermission.oops')}
          </Text>
          <Text size="lg" c="dimmed" ta="center">
            {t('noPermission.message')}
          </Text>
        </Stack>
        <Button
          size="md"
          radius="xl"
          onClick={() => navigate('/')}
          style={{
            background: 'linear-gradient(135deg, #1864AB, #228BE6)',
            fontSize: '1.5rem',
            fontWeight: 600,
            padding: '0 32px',
            height: '48px',
          }}
        >
          {t('noPermission.goToDashboard')}
        </Button>
      </Stack>
    </Center>
  );
}

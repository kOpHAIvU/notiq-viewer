import { Avatar, Badge, Group, Text } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Profile } from '~/interfaces/user.interface';

import { useAuth } from '../../hooks/useAuth';
import { getCurrentUser } from '../../services/graphServices';

export interface UserItemInterface {
  userId: string;
  fullName: string;
  gmail: string;
  avatar: string;
  access: string | undefined;
}

export function AdminItem({ ownerId }: { ownerId: string }) {
  const { t } = useTranslation();
  const profile = useAuth();
  const [userData, setUserData] = useState<Profile | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    getCurrentUser()
      .then((data) => {
        if (data) setUserData(data);
      })
      .catch(() => undefined);
  }, [ownerId]);

  return (
    <Group justify="space-between" py="xs">
      <Group gap="sm">
        <Avatar src={userData?.avatar} size="sm" radius="xl" />
        <div>
          <Text size="sm" fw={600}>
            {userData?.fullName || t('adminItem.emptyName')}{' '}
            {userData?.id === profile?._id && (
              <Text span c="blue" size="xs">
                {t('common.you')}
              </Text>
            )}
          </Text>
          <Text size="xs" c="dimmed">
            {userData?.email || t('adminItem.emptyEmail')}
          </Text>
        </div>
      </Group>
      <Badge variant="light" color="blue" size="sm" radius="sm">
        {t('adminItem.owner')}
      </Badge>
    </Group>
  );
}

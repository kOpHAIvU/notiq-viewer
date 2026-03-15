import { Avatar, Group, Text, Badge } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../layout/DashBoardLayout';
import { getUser } from '../../services/graphServices';
import { UserItemInterface } from '../UserItem';

export function AdminItem({ ownerId }: { ownerId: string }) {
  const { t } = useTranslation('components/AdminItem');
  const profile = useAuth();
  const [userData, setUserData] = useState<UserItemInterface | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    getUser(ownerId)
      .then((data) => {
        if (data) setUserData({ ...data, userId: data._id, access: 'Owner' });
      })
      .catch(console.error);
  }, [ownerId]);

  return (
    <Group justify="space-between" py="xs">
      <Group gap="sm">
        <Avatar
          src={userData?.avatar || 'https://i.pinimg.com/736x/5e/e0/82/5ee082781b8c41406a2a50a0f32d6aa6.jpg'}
          size="sm"
          radius="xl"
        />
        <div>
          <Text size="sm" fw={600}>
            {userData?.fullName || 'No Name'}{' '}
            {userData?.userId === profile?._id && (
              <Text span c="blue" size="xs">
                {t('(You)')}
              </Text>
            )}
          </Text>
          <Text size="xs" c="dimmed">
            {userData?.gmail || 'N/A'}
          </Text>
        </div>
      </Group>
      <Badge variant="light" color="blue" size="sm" radius="sm">
        {t('owner')}
      </Badge>
    </Group>
  );
}

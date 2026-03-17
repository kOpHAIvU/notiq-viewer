import { Avatar, Group, Select, Text } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_AVATAR } from '../../constants/assets';
import { useAuth } from '../../hooks/useAuth';
import { getUser } from '../../services/graphServices';
import { SharedUser } from '../../types/pdf';

export interface UserItemInterface {
  userId: string;
  fullName: string;
  gmail: string;
  avatar: string;
  access: string | undefined;
}

export function UserItem({ sharedUser }: { sharedUser: SharedUser | null }) {
  const { t } = useTranslation();
  const profile = useAuth();
  const [access, setAccess] = useState(sharedUser?.access || 'View');
  const [userData, setUserData] = useState<UserItemInterface | null>(null);

  useEffect(() => {
    if (!sharedUser?.userId) return;
    getUser(sharedUser.userId)
      .then((data) => {
        if (data) setUserData({ ...data, userId: data._id, access: sharedUser.access });
      })
      .catch(() => undefined);
  }, [sharedUser?.access, sharedUser?.userId]);

  return (
    <Group justify="space-between" py="xs">
      <Group gap="sm">
        <Avatar src={userData?.avatar || DEFAULT_AVATAR} size="sm" radius="xl" />
        <div>
          <Text size="sm" fw={600}>
            {userData?.fullName || t('userItem.emptyName')}{' '}
            {userData?.userId === profile?._id && (
              <Text span c="blue" size="xs">
                {t('common.you')}
              </Text>
            )}
          </Text>
          <Text size="xs" c="dimmed">
            {userData?.gmail || t('userItem.emptyEmail')}
          </Text>
        </div>
      </Group>
      <Select
        value={access}
        onChange={(value) => {
          if (value) setAccess(value);
        }}
        data={[
          { value: 'Edit', label: t('userItem.edit') },
          { value: 'View', label: t('userItem.view') },
          { value: 'Remove', label: t('userItem.remove') },
        ]}
        size="xs"
        radius="md"
        w={90}
        allowDeselect={false}
      />
    </Group>
  );
}

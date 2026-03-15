import { Avatar, Group, Text, Select } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../layout/DashBoardLayout';
import { SharedUser } from '../../pages/PdfViewer';
import { getUser } from '../../services/graphServices';

export interface UserItemInterface {
  userId: string;
  fullName: string;
  gmail: string;
  avatar: string;
  access: string | undefined;
}

export function UserItem({ sharedUser }: { sharedUser: SharedUser | null }) {
  const { t } = useTranslation('components/UserItem');
  const profile = useAuth();
  const [access, setAccess] = useState(sharedUser?.access || 'View');
  const [userData, setUserData] = useState<UserItemInterface | null>(null);

  const handleChange = (value: string | null) => {
    if (!value || !sharedUser) return;
    setAccess(value);
  };

  useEffect(() => {
    if (!sharedUser?.userId) return;
    getUser(sharedUser.userId)
      .then((data) => {
        if (data) setUserData({ ...data, userId: data._id, access: sharedUser?.access });
      })
      .catch(console.error);
  }, [sharedUser?.userId, sharedUser?.access]);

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
      <Select
        value={access}
        onChange={handleChange}
        data={[
          { value: 'Edit', label: t('Edit') },
          { value: 'View', label: t('View') },
          { value: 'Remove', label: t('Remove') },
        ]}
        size="xs"
        radius="md"
        w={90}
        allowDeselect={false}
      />
    </Group>
  );
}

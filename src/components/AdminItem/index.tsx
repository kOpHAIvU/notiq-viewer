import { useEffect, useState } from 'react';
import { useAuth } from '../../layout/DashBoardLayout';
import Cookies from 'js-cookie';
import { UserItemInterface } from '../UserItem';
import { useTranslation } from 'react-i18next';
import { Avatar, Group, Text, Badge } from '@mantine/core';

export function AdminItem({ ownerId }: { ownerId: string | undefined }) {
  const { t } = useTranslation('components/AdminItem');
  const profile = useAuth();
  const token = Cookies.get('DITokens');
  const [userData, setUserData] = useState<UserItemInterface | null>(null);

  useEffect(() => {
    if (ownerId) getInformation();
  }, [ownerId]);

  const getInformation = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/user/user-information/${ownerId}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error');
      const responseData = await res.json();
      setUserData({
        userId: responseData.data._id,
        fullName: responseData.data.fullName,
        gmail: responseData.data.gmail,
        avatar: responseData.data.avatar,
        access: 'Owner',
      });
    } catch (error) {
      console.error('getInformation error:', error);
    }
  };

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
            {userData?.userId === profile?._id && <Text span c="blue" size="xs">{t('(You)')}</Text>}
          </Text>
          <Text size="xs" c="dimmed">{userData?.gmail || 'N/A'}</Text>
        </div>
      </Group>
      <Badge variant="light" color="blue" size="sm" radius="sm">
        {t('owner')}
      </Badge>
    </Group>
  );
}

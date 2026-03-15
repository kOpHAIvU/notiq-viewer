import { useEffect, useState } from 'react';
import { useAuth } from '../../layout/DashBoardLayout';
import { SharedUser } from '../../pages/PdfViewer';
import Cookies from 'js-cookie';
import { useTranslation } from 'react-i18next';
import { Avatar, Group, Text, Select } from '@mantine/core';

export interface UserItemInterface {
  userId: string;
  fullName: string;
  gmail: string;
  avatar: string;
  access: string | undefined;
}

export function UserItem({ sharedUser, setSharedUser }: { sharedUser: SharedUser | null; setSharedUser: Function }) {
  const { t } = useTranslation('components/UserItem');
  const profile = useAuth();
  const token = Cookies.get('DITokens');
  const [access, setAccess] = useState(sharedUser?.access || 'View');
  const [userData, setUserData] = useState<UserItemInterface | null>(null);

  const handleChange = (value: string | null) => {
    if (!value || !sharedUser) return;
    setAccess(value);
    setSharedUser((prev: SharedUser[]) =>
      prev.map((user) => (user.userId === sharedUser.userId ? { ...user, access: value } : user)),
    );
  };

  useEffect(() => {
    if (sharedUser?.userId) getInformation();
  }, [sharedUser?.userId]);

  const getInformation = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/user/user-information/${sharedUser?.userId}`, {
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
        access: sharedUser?.access,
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

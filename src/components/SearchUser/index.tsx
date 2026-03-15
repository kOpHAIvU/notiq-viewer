import { TextInput, Paper, Avatar, Text, Stack } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';

import { SharedUser } from '../../pages/PdfViewer';
import { searchUsers } from '../../services/graphServices';

import styles from './SearchUser.module.scss';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/5e/e0/82/5ee082781b8c41406a2a50a0f32d6aa6.jpg';

interface User {
  _id: string;
  avatar: string;
  fullName: string;
  gmail: string;
}

export function SearchUser({
  fileId,
  sharedUser,
  setSharedUser,
}: {
  fileId: string | undefined;
  sharedUser: SharedUser[] | undefined;
  setSharedUser: Function;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [userData, setUserData] = useState<User[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!searchTerm) {
      setUserData([]);
      setShowDropdown(false);
      return;
    }
    const timeout = setTimeout(() => {
      searchUsers(searchTerm, fileId)
        .then((users) => {
          const filtered = users.filter((u) => !sharedUser?.some((s) => s.userId === u._id));
          setUserData(filtered.map((u) => ({ ...u, avatar: u.avatar || DEFAULT_AVATAR })));
          setShowDropdown(filtered.length > 0);
        })
        .catch(console.error);
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchTerm, fileId, sharedUser]);

  return (
    <div className={styles.wrapper}>
      <TextInput
        ref={inputRef}
        placeholder="Search by email or name"
        value={searchTerm}
        onChange={(e) => {
          setUserData([]);
          setSearchTerm(e.target.value);
        }}
        size="sm"
        radius="md"
      />
      {showDropdown && userData.length > 0 && (
        <Paper className={styles.dropdown} shadow="sm" radius="md">
          <Stack gap={0}>
            {userData.map((user) => (
              <div
                key={user._id}
                className={styles.dropdownItem}
                onClick={() => {
                  setSharedUser((prev: SharedUser[]) => [...prev, { _id: '', userId: user._id, access: 'View' }]);
                  setShowDropdown(false);
                  setSearchTerm('');
                  if (inputRef.current) inputRef.current.value = '';
                }}
              >
                <Avatar src={user.avatar} size="sm" radius="xl" />
                <div>
                  <Text size="sm" fw={600}>
                    {user.fullName || 'No Name'}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {user.gmail}
                  </Text>
                </div>
              </div>
            ))}
          </Stack>
        </Paper>
      )}
    </div>
  );
}

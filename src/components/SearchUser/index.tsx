import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { SharedUser } from '../../pages/PdfViewer';
import { TextInput, Paper, Avatar, Text, Group, Stack } from '@mantine/core';
import styles from './SearchUser.module.scss';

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
  const token = Cookies.get('DITokens');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [userData, setUserData] = useState<User[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!searchTerm) { setUserData([]); setShowDropdown(false); return; }
    if (debounceTimeout) clearTimeout(debounceTimeout);
    const timeout = setTimeout(() => searchUser(searchTerm), 500);
    setDebounceTimeout(timeout);
  }, [searchTerm]);

  const searchUser = async (input: string) => {
    try {
      const res = await fetch(`${process.env.REACT_APP_BE_URI}/user/search-user`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId, searchInput: input }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Error');
      const responseData = await res.json();
      if (responseData.data.user.length > 0) {
        const newUser: User[] = responseData.data.user.map((data: any) => ({
          _id: data._id,
          avatar: data.avatar || 'https://i.pinimg.com/736x/5e/e0/82/5ee082781b8c41406a2a50a0f32d6aa6.jpg',
          fullName: data.fullName,
          gmail: data.gmail,
        }));
        const filtered = newUser.filter((u) => !sharedUser?.some((s) => s.userId === u._id));
        setUserData(filtered);
        setShowDropdown(true);
      } else {
        setUserData([]);
        setShowDropdown(false);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  return (
    <div className={styles.wrapper}>
      <TextInput
        ref={inputRef}
        placeholder="Search by email or name"
        value={searchTerm}
        onChange={(e) => { setUserData([]); setSearchTerm(e.target.value); }}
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
                  <Text size="sm" fw={600}>{user.fullName || 'No Name'}</Text>
                  <Text size="xs" c="dimmed">{user.gmail}</Text>
                </div>
              </div>
            ))}
          </Stack>
        </Paper>
      )}
    </div>
  );
}

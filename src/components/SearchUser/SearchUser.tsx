import { Avatar, Paper, Stack, Text, TextInput } from '@mantine/core';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { SharedUser } from '~/types/pdf';

import { useSearchUser } from './useSearchUser';

import styles from './SearchUser.module.scss';

interface SearchUserProps {
  fileId?: string;
  sharedUser?: SharedUser[];
  setSharedUser: React.Dispatch<React.SetStateAction<SharedUser[] | undefined>>;
}

export function SearchUser({ fileId, sharedUser, setSharedUser }: SearchUserProps) {
  const { t } = useTranslation();
  const { inputRef, userData, showDropdown, searchTerm, setSearchTerm, handleSelectUser } = useSearchUser({
    fileId,
    sharedUser,
    setSharedUser,
  });

  return (
    <div className={styles.wrapper}>
      <TextInput
        ref={inputRef}
        placeholder={t('searchUser.searchPlaceholder')}
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
        }}
        size="sm"
        radius="md"
      />
      {showDropdown && userData.length > 0 && (
        <Paper className={styles.dropdown} shadow="sm" radius="md">
          <Stack gap={0}>
            {userData.map((user) => (
              <button
                type="button"
                key={user._id}
                className={styles.dropdownItem}
                onClick={() => handleSelectUser(user._id)}
              >
                <Avatar src={user.avatar} size="sm" radius="xl" />
                <div>
                  <Text size="sm" fw={600}>
                    {user.fullName || t('searchUser.emptyName')}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {user.gmail}
                  </Text>
                </div>
              </button>
            ))}
          </Stack>
        </Paper>
      )}
    </div>
  );
}

import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';

import { DEFAULT_AVATAR } from '~/constants/assets';
import { searchUsers } from '~/services/graphServices';
import { SharedUser } from '~/types/pdf';

interface UserOption {
  _id: string;
  avatar: string;
  fullName: string;
  gmail: string;
}

interface UseSearchUserParams {
  fileId?: string;
  sharedUser?: SharedUser[];
  setSharedUser: Dispatch<SetStateAction<SharedUser[] | undefined>>;
}

export function useSearchUser({ fileId, sharedUser, setSharedUser }: UseSearchUserParams) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [userData, setUserData] = useState<UserOption[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!searchTerm) {
      setUserData([]);
      setShowDropdown(false);
      return undefined;
    }

    const timeout = setTimeout(() => {
      searchUsers(searchTerm, fileId)
        .then((users) => {
          const filteredUsers = users.filter((user) => !sharedUser?.some((item) => item.userId === user._id));
          setUserData(filteredUsers.map((user) => ({ ...user, avatar: user.avatar || DEFAULT_AVATAR })));
          setShowDropdown(filteredUsers.length > 0);
        })
        .catch(() => {
          setUserData([]);
          setShowDropdown(false);
        });
    }, 500);

    return () => clearTimeout(timeout);
  }, [fileId, searchTerm, sharedUser]);

  const handleSelectUser = (userId: string) => {
    setSharedUser((previousUsers) => [...(previousUsers ?? []), { userId, access: 'View' }]);
    setShowDropdown(false);
    setSearchTerm('');

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return {
    inputRef,
    userData,
    showDropdown,
    searchTerm,
    setSearchTerm,
    handleSelectUser,
  };
}

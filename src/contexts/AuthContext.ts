import { createContext } from 'react';

export interface ProfileType {
  _id: string;
  gmail: string;
  fullName: string;
  avatar: string;
  accountType: string;
  isActive: boolean;
}

export const AuthContext = createContext<ProfileType | null>(null);

export interface Profile {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  avatar: string;
  provider: string;
  payment: string;
  createdAt: string;
}

// Mirrors the backend's GraphQL `User` type.
export interface Profile {
  id: string;
  email: string;
  fullName?: string | null;
  provider?: string | null;
  createdAt?: string | null;
}

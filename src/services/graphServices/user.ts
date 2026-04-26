import { GET_DASHBOARD, GET_CURRENT_USER, SEARCH_USERS } from '~/graphql/queries/user';
import { client } from '~/services/apollo/client';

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

export async function getCurrentUser(): Promise<Profile | null> {
  const res = await client.query({ query: GET_CURRENT_USER });
  const user = res.data?.getCurrentUser;
  if (res.errors?.length || !user) return null;
  return user;

}

export interface SearchUserItem {
  _id: string;
  avatar: string;
  fullName: string;
  gmail: string;
}

export async function searchUsers(searchInput: string, fileId?: string): Promise<SearchUserItem[]> {
  const res = await client.query({
    query: SEARCH_USERS,
    variables: { fileId: fileId ?? null, searchInput },
  });
  const data = res.data?.searchUsers;
  if (res.errors?.length || !data?.user) return [];
  return data.user as SearchUserItem[];
}

export interface RecentDocItem {
  pdf: { _id: string; fileName: string; type: string };
  user: { _id: string; fullName: string; avatar: string };
  recent: { date: string };
}

export interface DashboardData {
  me: Profile | null;
  recentDocuments?: {
    totalRecords: number;
    totalPages: number;
    items: RecentDocItem[];
  };
}

export async function getDashboard(page: number, limit: number, isDesc: boolean): Promise<DashboardData | null> {
  const res = await client.query({
    query: GET_DASHBOARD,
    variables: { page, limit, isDesc },
  });
  if (res.errors?.length) return null;
  return res.data as DashboardData;
}

/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { USE_GRAPHQL } from '~/constants/graphConstant';
import { GET_DASHBOARD, GET_ME, GET_USER, SEARCH_USERS } from '~/graphql/queries/user';
import { client } from '~/services/apollo/client';
import { restFetch } from '~/services/restClient';

export interface Profile {
  _id: string;
  gmail: string;
  fullName: string;
  avatar: string;
  accountType: string;
  isActive: boolean;
}

export async function getMe(): Promise<Profile | null> {
  if (USE_GRAPHQL) {
    const res = await client.query({ query: GET_ME });
    const me = res.data?.me;
    if (res.errors?.length || !me) return null;
    return me as Profile;
  }
  const { data } = await restFetch<Profile>('/user/profile', { method: 'GET' });
  if (!data) return null;
  return {
    _id: data._id,
    gmail: data.gmail,
    fullName: data.fullName,
    avatar: data.avatar,
    accountType: data.accountType,
    isActive: data.isActive,
  };
}

export async function getUser(id: string): Promise<Profile | null> {
  if (USE_GRAPHQL) {
    const res = await client.query({ query: GET_USER, variables: { id } });
    const user = res.data?.user;
    if (res.errors?.length || !user) return null;
    return user as Profile;
  }
  const { data } = await restFetch<Profile>(`/user/user-information/${id}`, {
    method: 'GET',
  });
  if (!data) return null;
  return {
    _id: data._id,
    gmail: data.gmail,
    fullName: data.fullName,
    avatar: data.avatar,
    accountType: data.accountType,
    isActive: data.isActive,
  };
}

export interface SearchUserItem {
  _id: string;
  avatar: string;
  fullName: string;
  gmail: string;
}

export async function searchUsers(searchInput: string, fileId?: string): Promise<SearchUserItem[]> {
  if (USE_GRAPHQL) {
    const res = await client.query({
      query: SEARCH_USERS,
      variables: { fileId: fileId ?? null, searchInput },
    });
    const data = res.data?.searchUsers;
    if (res.errors?.length || !data?.user) return [];
    return data.user as SearchUserItem[];
  }
  const { data } = await restFetch<{ user: SearchUserItem[] }>('/user/search-user', {
    method: 'POST',
    body: JSON.stringify({ fileId, searchInput }),
  });
  if (!data?.user) return [];
  return data.user;
}

export interface RecentDocItem {
  pdf: { _id: string; fileName: string; type: string };
  user: { _id: string; fullName: string; avatar: string };
  recent: { date: string };
}

export interface DashboardData {
  me: Profile | null;
  recentDocuments: {
    totalRecords: number;
    totalPages: number;
    items: RecentDocItem[];
  };
}

export async function getDashboard(page: number, limit: number, isDesc: boolean): Promise<DashboardData | null> {
  if (USE_GRAPHQL) {
    const res = await client.query({
      query: GET_DASHBOARD,
      variables: { page, limit, isDesc },
    });
    if (res.errors?.length) return null;
    return res.data as DashboardData;
  }
  const me = await getMe();
  const { data } = await restFetch<{
    totalRecords: number;
    totalPages: number;
    returnData: RecentDocItem[];
  }>(`/recent-document?page=${page}&limit=${limit}&isDesc=${isDesc ? 'true' : 'false'}`, {
    method: 'GET',
  });
  if (!data) return null;
  return {
    me,
    recentDocuments: {
      totalRecords: data.totalRecords ?? 0,
      totalPages: data.totalPages ?? 0,
      items: data.returnData ?? [],
    },
  };
}

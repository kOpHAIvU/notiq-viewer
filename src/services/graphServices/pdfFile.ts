import { USE_GRAPHQL } from '~/constants/graphConstant';
import { ADD_USER_PERMISSION, SET_PDF_FILE_PUBLIC } from '~/graphql/mutations/pdfFile';
import { GET_PDF_FILE, GET_RECENT_DOCUMENTS } from '~/graphql/queries/pdfFile';
import { client } from '~/services/apollo/client';
import { restFetch } from '~/services/restClient';

export interface SharedLink {
  _id: string;
  access: string;
  token: string;
}

export interface SharedUser {
  userId: string;
  access: string;
}

export interface PdfFileData {
  file: {
    _id: string;
    fileName: string;
    ownerId: string;
    sharedLink: SharedLink[];
    sharedWith: SharedUser[];
    isPublic: boolean;
    updatedAt: string;
  };
  url: string;
  access: string;
}

export async function getPdfFile(
  id: string,
  shared?: string | null
): Promise<{ data: PdfFileData | null; error: string | null }> {
  if (USE_GRAPHQL) {
    const res = await client.query({
      query: GET_PDF_FILE,
      variables: { id, shared: shared ?? null },
    });
    const data = res.data?.pdfFile;
    if (res.errors?.length) {
      const msg = (res.errors[0] as any)?.message ?? 'Unknown error';
      if (msg.includes('not found') || msg === 'File id not found') return { data: null, error: 'Not found' };
      return { data: null, error: 'No permission' };
    }
    if (!data) return { data: null, error: 'No permission' };
    return { data: data as PdfFileData, error: null };
  }
  const path = `/pdf-files/${id}${shared ? `?shared=${shared}` : ''}`;
  const { data, message } = await restFetch<{
    file: PdfFileData['file'];
    url: string;
    access: string;
  }>(path, { method: 'GET' });
  if (message && message !== 'Success') {
    if (message === 'File id not found') return { data: null, error: 'Not found' };
    return { data: null, error: 'No permission' };
  }
  if (!data) return { data: null, error: 'No permission' };
  return {
    data: { file: data.file, url: data.url, access: data.access },
    error: null,
  };
}

export interface RecentDocumentRow {
  pdf: { _id: string; fileName: string; type: string };
  user: { _id: string; fullName: string; avatar: string };
  recent: { date: string };
}

export async function getRecentDocuments(
  page: number,
  limit: number,
  isDesc: boolean
): Promise<{
  totalRecords: number;
  totalPages: number;
  items: RecentDocumentRow[];
} | null> {
  if (USE_GRAPHQL) {
    const res = await client.query({
      query: GET_RECENT_DOCUMENTS,
      variables: { page, limit, isDesc },
    });
    const data = res.data?.recentDocuments;
    if (res.errors?.length || !data) return null;
    return {
      totalRecords: data.totalRecords ?? 0,
      totalPages: data.totalPages ?? 0,
      items: (data.items ?? []) as RecentDocumentRow[],
    };
  }
  const { data } = await restFetch<{
    totalRecords: number;
    totalPages: number;
    returnData: RecentDocumentRow[];
  }>(`/recent-document?page=${page}&limit=${limit}&isDesc=${isDesc}`, {
    method: 'GET',
  });
  if (!data) return null;
  return {
    totalRecords: data.totalRecords ?? 0,
    totalPages: data.totalPages ?? 0,
    items: data.returnData ?? [],
  };
}

export async function setPdfFilePublic(
  fileId: string,
  isPublic: boolean
): Promise<{ sharedLink?: SharedLink[]; error?: string }> {
  if (USE_GRAPHQL) {
    const res = await client.mutate({
      mutation: SET_PDF_FILE_PUBLIC,
      variables: { fileId, isPublic },
    });
    const data = res.data?.setPdfFilePublic;
    if (res.errors?.length) return { error: (res.errors[0] as any)?.message ?? 'Error' };
    return { sharedLink: data?.sharedLink };
  }
  const { data, message } = await restFetch<{ sharedLink: SharedLink[] }>('/pdf-files/public', {
    method: 'PATCH',
    body: JSON.stringify({ fileId, isPublic }),
  });
  if (message && message !== 'Success') return { error: message };
  return { sharedLink: data?.sharedLink };
}

export async function addUserPermission(
  fileId: string,
  userId: string,
  access: string
): Promise<{ success: boolean; error?: string }> {
  if (USE_GRAPHQL) {
    const res = await client.mutate({
      mutation: ADD_USER_PERMISSION,
      variables: { fileId, userId, access },
    });
    if (res.errors?.length) return { success: false, error: (res.errors[0] as any)?.message };
    return { success: true };
  }
  const { message } = await restFetch('/pdf-files/add-user-permission', {
    method: 'POST',
    body: JSON.stringify({ fileId, userId, access }),
  });
  if (message && message !== 'Success') return { success: false, error: message };
  return { success: true };
}

import { getRecentDocuments, RecentDocumentRow } from '~/services/graphServices';

export interface DocumentsListResponse {
  totalRecords: number;
  totalPages: number;
  items: RecentDocumentRow[];
}

export async function fetchDocuments(params: {
  page: number;
  limit: number;
  isDesc: boolean;
}): Promise<DocumentsListResponse> {
  const response = await getRecentDocuments(params.page, params.limit, params.isDesc);
  if (!response) {
    return {
      totalRecords: 0,
      totalPages: 0,
      items: [],
    };
  }
  return response;
}

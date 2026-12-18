import type { RecentDocumentRow } from '~/services/graphServices';

export interface DocumentsListResponse {
  totalRecords: number;
  totalPages: number;
  items: RecentDocumentRow[];
}

export interface FetchDocumentsParams {
  page: number;
  limit: number;
  isDesc: boolean;
}

// The backend has no recentDocuments query yet, so this returns an empty page until it does.
export function fetchDocuments(_params: FetchDocumentsParams): Promise<DocumentsListResponse> {
  return Promise.resolve({
    totalRecords: 0,
    totalPages: 0,
    items: [],
  });
}

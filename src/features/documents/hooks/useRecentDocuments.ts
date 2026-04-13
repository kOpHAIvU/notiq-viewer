import { useQuery } from '@tanstack/react-query';

import { fetchDocuments } from '../api/documents.api';

export function useRecentDocuments(page: number, limit: number, isDesc: boolean) {
  return useQuery({
    queryKey: ['documents', page, limit, isDesc],
    queryFn: () => fetchDocuments({ page, limit, isDesc }),
    placeholderData: (previousData) => previousData,
  });
}

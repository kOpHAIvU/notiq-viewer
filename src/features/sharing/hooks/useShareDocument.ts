import { useMutation } from '@tanstack/react-query';

import { addUserPermission } from '~/services/graphServices';

export function useShareDocument() {
  return useMutation({
    mutationFn: (params: { fileId: string; userId: string; access: string }) =>
      addUserPermission(params.fileId, params.userId, params.access),
  });
}

import { useMutation } from '@tanstack/react-query';

import { setPdfFilePublic } from '~/services/graphServices';

export function useSetDocumentPublic() {
  return useMutation({
    mutationFn: (params: { fileId: string; isPublic: boolean }) => setPdfFilePublic(params.fileId, params.isPublic),
  });
}

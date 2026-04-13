import { useMutation } from '@tanstack/react-query';

import { login } from '~/services/graphServices/authentication';

export function useLoginMutation() {
  return useMutation({
    mutationFn: (params: { email: string; password: string }) => login(params.email, params.password),
  });
}

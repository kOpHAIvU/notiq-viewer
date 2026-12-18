import { useAppSelector } from '~/reduxStore/hooks';
import { RootState } from '~/reduxStore/store';

export const useGetCurrentUser = () => useAppSelector((state: RootState) => state.user.info);

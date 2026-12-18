import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { Profile } from '~/interfaces/user.interface';

interface UserState {
  info: Profile | null;
}

const initialState: UserState = {
  info: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<Profile | null>) => {
      state.info = action.payload;
    },
    clearUser: (state) => {
      state.info = null;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;

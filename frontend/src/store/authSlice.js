import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'blck_user_auth';

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: saved?.user || null,
    token: saved?.token || null,
  },
  reducers: {
    setCredentials(state, { payload }) {
      state.user = payload.user;
      state.token = payload.token;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: payload.user, token: payload.token }));
    },
    updateUser(state, { payload }) {
      state.user = payload;
      if (state.token) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: payload, token: state.token }));
      }
    },
    logoutUser(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem(STORAGE_KEY);
    },
  },
});

export const { setCredentials, updateUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectUserToken = (state) => state.auth.token;
export const selectIsUserAuthenticated = (state) => Boolean(state.auth.token && state.auth.user);

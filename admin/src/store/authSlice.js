import { createSlice } from '@reduxjs/toolkit';

const saved = (() => {
  try {
    const parsed = JSON.parse(localStorage.getItem('blck_admin_auth'));
    if (parsed && typeof parsed.token === 'string' && parsed.token.trim()) {
      return parsed;
    }
    return null;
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
    loginSuccess(state, { payload }) {
      state.user = payload.user;
      state.token = payload.token;
      localStorage.setItem('blck_admin_auth', JSON.stringify(payload));
    },
    setAuthUser(state, { payload }) {
      if (!payload) return;
      state.user = payload;
      if (state.token) {
        localStorage.setItem(
          'blck_admin_auth',
          JSON.stringify({ user: payload, token: state.token })
        );
      }
    },
    logoutSuccess(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('blck_admin_auth');
    },
  },
});

export const { loginSuccess, setAuthUser, logoutSuccess } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) =>
  Boolean(typeof state.auth.token === 'string' && state.auth.token.trim());

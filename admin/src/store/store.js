import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi.js';
import authReducer from './authSlice.js';
import adminReducer from './adminSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    admin: adminReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

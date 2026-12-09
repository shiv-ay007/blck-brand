import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// .env se dono URLs le lo, fallback bhi de do
const LOCAL_URL = import.meta.env.VITE_BACKEND_URL        || 'http://localhost:5000/api';
const PROD_URL  = import.meta.env.VITE_BACKEND_URL_PROD   || 'https://blck-brand-backend-api.onrender.com/api';

// frontend kis host pe chal raha hai check karo
const host = window.location.hostname;
const isLocal =
  host === 'localhost' ||
  host === '127.0.0.1' ||
  host === '[::1]' ||
  host.startsWith('192.168.') ||   // LAN IP (optional, testing ke liye)
  host.startsWith('10.');

export const baseUrl = isLocal ? LOCAL_URL : PROD_URL;

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    'Banner',
    'Gallery',
    'Blog',
    'Product',
    'Category',
    'ComboPair',
    'BundleCombo',
    'Order',
    'Customer',
    'Discount',
  ],
  endpoints: () => ({}),
});
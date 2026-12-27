import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// .env se dono URLs le lo, fallback bhi de do
const LOCAL_URL = import.meta.env.VITE_BACKEND_URL     
const PROD_URL  = import.meta.env.VITE_BACKEND_URL_PROD 

// frontend kis host pe chal raha hai check karo
const host = window.location.hostname;
const isLocal =
  host === 'localhost' ||
  host === '127.0.0.1' ||
  host === '[::1]' ||
  host.startsWith('192.168.') ||   // LAN IP (optional, testing ke liye)
  host.startsWith('10.');

export const baseUrl = isLocal ? LOCAL_URL : PROD_URL;

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    localStorage.removeItem('blck_admin_auth');
    api.dispatch({ type: 'auth/logoutSuccess' });
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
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
    'Enquiry',
    'Payment',
    'Return',
    'WhatsApp',
  ],
  endpoints: () => ({}),
});
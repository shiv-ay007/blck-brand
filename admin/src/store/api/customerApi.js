import { baseApi } from './baseApi.js';

export const customerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query({
      query: (params = {}) => ({
        url: '/customers',
        params,
      }),
      providesTags: ['Customer'],
    }),
    toggleCustomerStatus: builder.mutation({
      query: (id) => ({
        url: `/customers/${id}/status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Customer'],
    }),
  }),
});

export const { useGetCustomersQuery, useToggleCustomerStatusMutation } = customerApi;

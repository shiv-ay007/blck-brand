import { baseApi } from './baseApi.js';

export const customerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    saveCustomer: builder.mutation({
      query: (body) => ({
        url: '/customers/save',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Customer'],
    }),
    loginCustomer: builder.mutation({
      query: (body) => ({
        url: '/customers/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Customer'],
    }),
    getCustomerProfile: builder.query({
      query: () => '/customers/profile',
      providesTags: ['Customer'],
    }),
    updateCustomerProfile: builder.mutation({
      query: (body) => ({
        url: '/customers/profile',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Customer'],
    }),
    addShippingAddress: builder.mutation({
      query: (body) => ({
        url: '/customers/addresses',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Customer'],
    }),
    deleteShippingAddress: builder.mutation({
      query: (addressId) => ({
        url: `/customers/addresses/${addressId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Customer'],
    }),
  }),
});

export const {
  useSaveCustomerMutation,
  useLoginCustomerMutation,
  useGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
  useAddShippingAddressMutation,
  useDeleteShippingAddressMutation,
} = customerApi;

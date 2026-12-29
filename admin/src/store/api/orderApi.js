import { baseApi } from './baseApi';

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOrders: builder.query({
      query: (params = {}) => ({
        url: '/orders',
        params,
      }),
      providesTags: ['Order'],
    }),
    getAdminOrderById: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Order', id }],
    }),
    shipOrderToDelhivery: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/ship`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Order'],
    }),
    trackAdminOrder: builder.mutation({
      query: (id) => `/orders/${id}/track`,
      invalidatesTags: ['Order'],
    }),
    updateAdminOrderStatus: builder.mutation({
      query: ({ id, orderStatus }) => ({
        url: `/orders/${id}/status`,
        method: 'PATCH',
        body: { orderStatus },
      }),
      invalidatesTags: ['Order'],
    }),
    syncShopfloCatalog: builder.mutation({
      query: () => ({
        url: '/orders/shopflo/sync-catalog',
        method: 'POST',
      }),
    }),
  }),
});

export const {
  useGetAdminOrdersQuery,
  useGetAdminOrderByIdQuery,
  useShipOrderToDelhiveryMutation,
  useTrackAdminOrderMutation,
  useUpdateAdminOrderStatusMutation,
  useSyncShopfloCatalogMutation,
} = orderApi;

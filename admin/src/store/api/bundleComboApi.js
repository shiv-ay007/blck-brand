import { baseApi } from './baseApi.js';

export const bundleComboApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBundleCombos: builder.query({
      query: (params = {}) => ({
        url: '/bundle-combos',
        params,
      }),
      providesTags: ['BundleCombo'],
    }),

    getBundleComboById: builder.query({
      query: (id) => `/bundle-combos/${id}`,
      providesTags: (_res, _err, id) => ['BundleCombo', { type: 'BundleCombo', id }],
    }),

    createBundleCombo: builder.mutation({
      query: (body) => ({
        url: '/bundle-combos',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['BundleCombo'],
    }),

    updateBundleCombo: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/bundle-combos/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => ['BundleCombo', { type: 'BundleCombo', id }],
    }),

    deleteBundleCombo: builder.mutation({
      query: (id) => ({
        url: `/bundle-combos/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['BundleCombo'],
    }),

    toggleBundleComboStatus: builder.mutation({
      query: (id) => ({
        url: `/bundle-combos/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: (_res, _err, id) => ['BundleCombo', { type: 'BundleCombo', id }],
    }),
  }),
});

export const {
  useGetBundleCombosQuery,
  useGetBundleComboByIdQuery,
  useCreateBundleComboMutation,
  useUpdateBundleComboMutation,
  useDeleteBundleComboMutation,
  useToggleBundleComboStatusMutation,
} = bundleComboApi;

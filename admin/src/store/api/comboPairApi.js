import { baseApi } from './baseApi.js';

export const comboPairApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getComboPairs: builder.query({
      query: (params = {}) => ({
        url: '/combo-pairs',
        params,
      }),
      providesTags: ['ComboPair'],
    }),

    getComboPairById: builder.query({
      query: (id) => `/combo-pairs/${id}`,
      providesTags: (_res, _err, id) => ['ComboPair', { type: 'ComboPair', id }],
    }),

    createComboPair: builder.mutation({
      query: (body) => ({
        url: '/combo-pairs',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ComboPair'],
    }),

    updateComboPair: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/combo-pairs/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => ['ComboPair', { type: 'ComboPair', id }],
    }),

    deleteComboPair: builder.mutation({
      query: (id) => ({
        url: `/combo-pairs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ComboPair'],
    }),

    toggleComboPairStatus: builder.mutation({
      query: (id) => ({
        url: `/combo-pairs/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: (_res, _err, id) => ['ComboPair', { type: 'ComboPair', id }],
    }),
  }),
});

export const {
  useGetComboPairsQuery,
  useGetComboPairByIdQuery,
  useCreateComboPairMutation,
  useUpdateComboPairMutation,
  useDeleteComboPairMutation,
  useToggleComboPairStatusMutation,
} = comboPairApi;

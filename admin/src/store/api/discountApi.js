import { baseApi } from './baseApi.js';

export const discountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDiscounts: builder.query({
      query: (params = {}) => ({
        url: '/discounts',
        params,
      }),
      providesTags: ['Discount'],
    }),
    createDiscount: builder.mutation({
      query: (body) => ({
        url: '/discounts',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Discount'],
    }),
    updateDiscount: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/discounts/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Discount'],
    }),
    toggleDiscountStatus: builder.mutation({
      query: (id) => ({
        url: `/discounts/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Discount'],
    }),
    deleteDiscount: builder.mutation({
      query: (id) => ({
        url: `/discounts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Discount'],
    }),
  }),
});

export const {
  useGetDiscountsQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useToggleDiscountStatusMutation,
  useDeleteDiscountMutation,
} = discountApi;

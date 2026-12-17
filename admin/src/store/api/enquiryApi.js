import { baseApi } from './baseApi.js';

export const enquiryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEnquiries: builder.query({
      query: (params = {}) => ({
        url: '/enquiries',
        params,
      }),
      providesTags: ['Enquiry'],
    }),
    updateEnquiryStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/enquiries/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Enquiry'],
    }),
    deleteEnquiry: builder.mutation({
      query: (id) => ({
        url: `/enquiries/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Enquiry'],
    }),
  }),
});

export const {
  useGetEnquiriesQuery,
  useUpdateEnquiryStatusMutation,
  useDeleteEnquiryMutation,
} = enquiryApi;

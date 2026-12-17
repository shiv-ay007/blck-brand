import { baseApi } from './baseApi.js';

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    submitEnquiry: builder.mutation({
      query: (body) => ({
        url: '/enquiries',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useSubmitEnquiryMutation } = contactApi;

import { baseApi } from "./baseApi.js";

export const returnApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyReturns: builder.query({
      query: () => "/returns/my",
      providesTags: ["Return"],
    }),
    createReturnRequest: builder.mutation({
      query: (body) => ({
        url: "/returns",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Return"],
    }),
    trackMyReturn: builder.mutation({
      query: (returnId) => ({
        url: `/returns/${returnId}/track`,
        method: "GET",
      }),
      invalidatesTags: ["Return"],
    }),
  }),
});

export const {
  useGetMyReturnsQuery,
  useCreateReturnRequestMutation,
  useTrackMyReturnMutation,
} = returnApi;

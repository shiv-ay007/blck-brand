import { baseApi } from "./baseApi";

export const returnApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminReturns: builder.query({
      query: () => "/returns",
      providesTags: ["Return"],
    }),
    approveReturn: builder.mutation({
      query: (id) => ({ url: `/returns/${id}/approve`, method: "POST" }),
      invalidatesTags: ["Return", "Payment"],
    }),
    rejectReturn: builder.mutation({
      query: ({ id, adminNote }) => ({
        url: `/returns/${id}/reject`,
        method: "POST",
        body: { adminNote },
      }),
      invalidatesTags: ["Return"],
    }),
    markReturnReceived: builder.mutation({
      query: ({ id, adminNote }) => ({
        url: `/returns/${id}/received`,
        method: "POST",
        body: { adminNote },
      }),
      invalidatesTags: ["Return"],
    }),
    initiateReturnRefund: builder.mutation({
      query: (id) => ({ url: `/returns/${id}/refund`, method: "POST" }),
      invalidatesTags: ["Return", "Payment"],
    }),
    trackAdminReturn: builder.mutation({
      query: (id) => ({ url: `/returns/${id}/track/admin`, method: "GET" }),
      invalidatesTags: ["Return"],
    }),
  }),
});

export const {
  useGetAdminReturnsQuery,
  useApproveReturnMutation,
  useRejectReturnMutation,
  useMarkReturnReceivedMutation,
  useInitiateReturnRefundMutation,
  useTrackAdminReturnMutation,
} = returnApi;

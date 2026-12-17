import { baseApi } from "./baseApi";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminPayments: builder.query({
      query: () => "/payments",
      providesTags: ["Payment"],
    }),
  }),
});

export const { useGetAdminPaymentsQuery } = paymentApi;

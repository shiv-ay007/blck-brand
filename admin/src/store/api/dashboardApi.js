import { baseApi } from './baseApi.js';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: () => '/dashboard',
    }),
  }),
});

export const { useGetDashboardStatsQuery } = dashboardApi;

import { baseApi } from './baseApi.js';

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getActiveBanners: builder.query({
      query: () => '/banners?isActive=true&all=true',
      providesTags: ['Banner'],
    }),
  }),
});

export const { useGetActiveBannersQuery } = bannerApi;

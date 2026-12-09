import { baseApi } from './baseApi.js';

export const bannerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBanners: builder.query({
      query: (params = {}) => ({
        url: '/banners',
        params,
      }),
      providesTags: ['Banner'],
    }),

    getBannerById: builder.query({
      query: (id) => `/banners/${id}`,
      providesTags: (_res, _err, id) => ['Banner', { type: 'Banner', id }],
    }),

    createBanner: builder.mutation({
      query: (formData) => ({
        url: '/banners',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['Banner'],
    }),

    updateBanner: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/banners/${id}`,
        method: 'PUT',
        body: formData,
        formData: true,
      }),
      invalidatesTags: (_res, _err, { id }) => ['Banner', { type: 'Banner', id }],
    }),

    deleteBanner: builder.mutation({
      query: (id) => ({
        url: `/banners/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Banner'],
    }),

    toggleBannerStatus: builder.mutation({
      query: (id) => ({
        url: `/banners/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: (_res, _err, id) => ['Banner', { type: 'Banner', id }],
    }),
  }),
});

export const {
  useGetBannersQuery,
  useGetBannerByIdQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useToggleBannerStatusMutation,
} = bannerApi;

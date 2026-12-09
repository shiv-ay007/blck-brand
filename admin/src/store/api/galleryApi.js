import { baseApi } from './baseApi.js';

export const galleryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGalleryItems: builder.query({
      query: (params = {}) => ({
        url: '/gallery',
        params,
      }),
      providesTags: ['Gallery'],
    }),

    createGalleryItem: builder.mutation({
      query: (formData) => ({
        url: '/gallery',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['Gallery'],
    }),

    updateGalleryItem: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/gallery/${id}`,
        method: 'PUT',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['Gallery'],
    }),

    deleteGalleryItem: builder.mutation({
      query: (id) => ({
        url: `/gallery/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Gallery'],
    }),

    toggleGalleryStatus: builder.mutation({
      query: (id) => ({
        url: `/gallery/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Gallery'],
    }),
  }),
});

export const {
  useGetGalleryItemsQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
  useToggleGalleryStatusMutation,
} = galleryApi;

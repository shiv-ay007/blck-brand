import { baseApi } from './baseApi.js';

export const blogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBlogs: builder.query({
      query: (params = {}) => ({
        url: '/blogs',
        params,
      }),
      providesTags: ['Blog'],
    }),

    getBlogById: builder.query({
      query: (id) => `/blogs/${id}`,
      providesTags: (_res, _err, id) => ['Blog', { type: 'Blog', id }],
    }),

    createBlog: builder.mutation({
      query: (formData) => ({
        url: '/blogs',
        method: 'POST',
        body: formData,
        formData: true,
      }),
      invalidatesTags: ['Blog'],
    }),

    updateBlog: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/blogs/${id}`,
        method: 'PUT',
        body: formData,
        formData: true,
      }),
      invalidatesTags: (_res, _err, { id }) => ['Blog', { type: 'Blog', id }],
    }),

    deleteBlog: builder.mutation({
      query: (id) => ({
        url: `/blogs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Blog'],
    }),

    toggleBlogStatus: builder.mutation({
      query: (id) => ({
        url: `/blogs/${id}/toggle-status`,
        method: 'PATCH',
      }),
      invalidatesTags: (_res, _err, id) => ['Blog', { type: 'Blog', id }],
    }),
  }),
});

export const {
  useGetBlogsQuery,
  useGetBlogByIdQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useToggleBlogStatusMutation,
} = blogApi;

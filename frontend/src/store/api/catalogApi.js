import { baseApi } from './baseApi.js';

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategoriesWithProducts: builder.query({
      query: () => '/categories/with-products',
      providesTags: ['Category', 'Product'],
    }),
    getAllActiveProducts: builder.query({
      query: () => '/products?isActive=true&all=true',
      providesTags: ['Product'],
    }),
    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Product', id }],
    }),
    getProductsByCategory: builder.query({
      query: (categoryId) => `/products?category=${categoryId}&isActive=true&all=true`,
      providesTags: ['Product'],
    }),
    getActiveComboPairs: builder.query({
      query: () => '/combo-pairs?isActive=true&all=true',
      providesTags: ['ComboPair'],
    }),
    getComboPairById: builder.query({
      query: (id) => `/combo-pairs/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'ComboPair', id }],
    }),
    getActiveBundleCombos: builder.query({
      query: () => '/bundle-combos?isActive=true&all=true',
      providesTags: ['BundleCombo'],
    }),
    getBundleComboById: builder.query({
      query: (id) => `/bundle-combos/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'BundleCombo', id }],
    }),
    getActiveGallery: builder.query({
      query: () => '/gallery?isActive=true&all=true',
      providesTags: ['Gallery'],
    }),
    getActiveBlogs: builder.query({
      query: () => '/blogs?isActive=true&all=true',
      providesTags: ['Blog'],
    }),
    getBlogById: builder.query({
      query: (id) => `/blogs/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Blog', id }],
    }),
  }),
});

export const {
  useGetCategoriesWithProductsQuery,
  useGetAllActiveProductsQuery,
  useGetProductByIdQuery,
  useGetProductsByCategoryQuery,
  useGetActiveComboPairsQuery,
  useGetComboPairByIdQuery,
  useGetActiveBundleCombosQuery,
  useGetBundleComboByIdQuery,
  useGetActiveGalleryQuery,
  useGetActiveBlogsQuery,
  useGetBlogByIdQuery,
} = catalogApi;

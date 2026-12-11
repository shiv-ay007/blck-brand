import { baseApi } from './baseApi.js';

const COLLECTION_ORDER_PATTERNS = [/art\s*of\s*sock/i, /colou?r\s*theory/i, /bamboo/i];

function sortCategoriesInSequence(list = []) {
  return [...list].sort((a, b) => {
    const idxA = COLLECTION_ORDER_PATTERNS.findIndex((re) => re.test(a?.name || ''));
    const idxB = COLLECTION_ORDER_PATTERNS.findIndex((re) => re.test(b?.name || ''));
    const rankA = idxA === -1 ? COLLECTION_ORDER_PATTERNS.length : idxA;
    const rankB = idxB === -1 ? COLLECTION_ORDER_PATTERNS.length : idxB;
    return rankA - rankB;
  });
}

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategoriesWithProducts: builder.query({
      query: () => '/categories/with-products',
      transformResponse: (response) =>
        response?.data ? { ...response, data: sortCategoriesInSequence(response.data) } : response,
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

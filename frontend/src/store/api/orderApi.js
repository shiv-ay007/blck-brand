import { baseApi } from './baseApi.js';

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    validateCoupon: builder.mutation({
      query: (body) => ({
        url: '/discounts/validate',
        method: 'POST',
        body,
      }),
    }),
    createRazorpayOrder: builder.mutation({
      query: (body) => ({
        url: '/orders/checkout/razorpay-order',
        method: 'POST',
        body,
      }),
    }),
    verifyRazorpayPayment: builder.mutation({
      query: (body) => ({
        url: '/orders/checkout/verify-payment',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Order', 'Customer', 'Product'],
    }),
    getMyOrders: builder.query({
      query: () => '/orders/my-orders',
      providesTags: ['Order'],
    }),
    trackMyOrder: builder.mutation({
      query: (orderId) => ({
        url: `/orders/my-orders/${orderId}/track`,
        method: 'GET',
      }),
      invalidatesTags: ['Order'],
    }),
    checkDeliveryServiceability: builder.mutation({
      query: (pincode) => `/shipping/serviceability/${encodeURIComponent(pincode)}`,
    }),
    trackAbandonedCart: builder.mutation({
      query: (body) => ({
        url: '/whatsapp/abandoned-cart',
        method: 'POST',
        body,
      }),
    }),
    getRecoveryCart: builder.query({
      query: (token) => `/whatsapp/recover/${encodeURIComponent(token)}`,
    }),
  }),
});

export const {
  useValidateCouponMutation,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useGetMyOrdersQuery,
  useTrackMyOrderMutation,
  useCheckDeliveryServiceabilityMutation,
  useTrackAbandonedCartMutation,
  useGetRecoveryCartQuery,
} = orderApi;

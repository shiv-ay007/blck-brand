import { baseApi } from './baseApi.js';

export const whatsappApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAbandonedCarts: builder.query({
      query: (params = {}) => ({
        url: '/whatsapp/abandoned-carts',
        params,
      }),
      providesTags: ['WhatsApp'],
    }),
    sendAbandonedReminder: builder.mutation({
      query: (id) => ({
        url: `/whatsapp/abandoned-carts/${id}/remind`,
        method: 'POST',
      }),
      invalidatesTags: ['WhatsApp'],
    }),
    runDueAbandonedReminders: builder.mutation({
      query: () => ({
        url: '/whatsapp/run-due',
        method: 'POST',
      }),
      invalidatesTags: ['WhatsApp'],
    }),
    sendTestWhatsApp: builder.mutation({
      query: (body) => ({
        url: '/whatsapp/test',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useGetAbandonedCartsQuery,
  useSendAbandonedReminderMutation,
  useRunDueAbandonedRemindersMutation,
  useSendTestWhatsAppMutation,
} = whatsappApi;

import { apiSlice } from './apiSlice.js';

export const bookingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBooking: builder.mutation({
      query: (bookingData) => ({
        url: '/bookings',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: ['Booking', 'Notification', 'AdminStats', 'AdminBookings'],
    }),
    getCustomerBookings: builder.query({
      query: (params = {}) => ({
        url: '/bookings/customer',
        params,
      }),
      providesTags: ['Booking'],
    }),
    getProviderBookings: builder.query({
      query: (params = {}) => ({
        url: '/bookings/provider',
        params,
      }),
      providesTags: ['Booking'],
    }),
    getBookingById: builder.query({
      query: (id) => `/bookings/${id}`,
      providesTags: (result, error, id) => [{ type: 'Booking', id }],
    }),
    updateBookingStatus: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/bookings/${id}/status`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Booking', id }, 'Booking', 'Provider', 'Notification', 'AdminStats', 'AdminBookings'],
    }),
    cancelBooking: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/bookings/${id}/cancel`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Booking', id }, 'Booking', 'Notification', 'AdminStats', 'AdminBookings'],
    }),
    addBookingAttachment: builder.mutation({
      query: ({ id, ...attachmentData }) => ({
        url: `/bookings/${id}/attachments`,
        method: 'POST',
        body: attachmentData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Booking', id }],
    }),
    checkActiveBooking: builder.query({
      query: (providerId) => `/bookings/check-active/${providerId}`,
      providesTags: ['Booking'],
    }),
  }),
});

export const {
  useCreateBookingMutation,
  useGetCustomerBookingsQuery,
  useGetProviderBookingsQuery,
  useGetBookingByIdQuery,
  useUpdateBookingStatusMutation,
  useCancelBookingMutation,
  useAddBookingAttachmentMutation,
  useCheckActiveBookingQuery,
} = bookingApi;

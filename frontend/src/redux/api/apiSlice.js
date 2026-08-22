import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || '/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token || localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    'User',
    'Provider',
    'Service',
    'Category',
    'Booking',
    'Review',
    'Notification',
    'Verification',
    'AdminStats',
    'AdminUsers',
    'AdminProviders',
    'AdminDocuments',
    'AdminBookings',
    'AdminReviews',
  ],
  endpoints: () => ({}),
});

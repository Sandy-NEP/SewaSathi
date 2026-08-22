import { apiSlice } from './apiSlice.js';

export const reviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createReview: builder.mutation({
      query: (reviewData) => ({
        url: '/reviews',
        method: 'POST',
        body: reviewData,
      }),
      invalidatesTags: ['Review', 'Provider', 'Booking', 'AdminReviews', 'AdminStats'],
    }),
    getMyReviews: builder.query({
      query: (params = {}) => ({
        url: '/reviews/my-reviews',
        params,
      }),
      providesTags: ['Review'],
    }),
    getProviderReviews: builder.query({
      query: ({ providerId, ...params }) => ({
        url: `/reviews/provider/${providerId}`,
        params,
      }),
      providesTags: ['Review'],
    }),
    updateReview: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/reviews/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Review', 'Provider'],
    }),
  }),
});

export const {
  useCreateReviewMutation,
  useGetMyReviewsQuery,
  useGetProviderReviewsQuery,
  useUpdateReviewMutation,
} = reviewApi;

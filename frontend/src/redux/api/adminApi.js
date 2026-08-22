import { apiSlice } from './apiSlice.js';

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminStats: builder.query({
      query: () => '/admin/dashboard',
      providesTags: ['AdminStats'],
    }),
    getAdminUsers: builder.query({
      query: (params = {}) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['AdminUsers'],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/admin/users/${id}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['AdminUsers', 'AdminStats'],
    }),
    getAdminProviders: builder.query({
      query: (params = {}) => ({
        url: '/admin/providers',
        params,
      }),
      providesTags: ['AdminProviders'],
    }),
    getPendingProviders: builder.query({
      query: (params = {}) => ({
        url: '/admin/providers/pending',
        params,
      }),
      providesTags: ['AdminProviders', 'Verification'],
    }),
    approveProvider: builder.mutation({
      query: ({ id, admin_note }) => ({
        url: `/admin/providers/${id}/approve`,
        method: 'PATCH',
        body: { admin_note },
      }),
      invalidatesTags: ['AdminProviders', 'AdminStats', 'Provider', 'Verification', 'AdminDocuments'],
    }),
    rejectProvider: builder.mutation({
      query: ({ id, admin_note }) => ({
        url: `/admin/providers/${id}/reject`,
        method: 'PATCH',
        body: { admin_note },
      }),
      invalidatesTags: ['AdminProviders', 'AdminStats', 'Provider', 'Verification', 'AdminDocuments'],
    }),
    suspendProvider: builder.mutation({
      query: ({ id, admin_note }) => ({
        url: `/admin/providers/${id}/suspend`,
        method: 'PATCH',
        body: { admin_note },
      }),
      invalidatesTags: ['AdminProviders', 'AdminStats', 'Provider'],
    }),
    getAdminDocuments: builder.query({
      query: (params = {}) => ({
        url: '/admin/documents',
        params,
      }),
      providesTags: ['AdminDocuments'],
    }),
    getAdminBookings: builder.query({
      query: (params = {}) => ({
        url: '/admin/bookings',
        params,
      }),
      providesTags: ['AdminBookings'],
    }),
    getAdminReviews: builder.query({
      query: (params = {}) => ({
        url: '/admin/reviews',
        params,
      }),
      providesTags: ['AdminReviews'],
    }),
    deleteAdminReview: builder.mutation({
      query: (id) => ({
        url: `/admin/reviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminReviews', 'AdminStats', 'Review'],
    }),
    manageCategory: builder.mutation({
      query: (categoryData) => ({
        url: categoryData.id ? `/admin/categories/${categoryData.id}` : '/admin/categories',
        method: categoryData.id ? 'PATCH' : 'POST',
        body: categoryData,
      }),
      invalidatesTags: ['Category', 'AdminStats'],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useGetAdminProvidersQuery,
  useGetPendingProvidersQuery,
  useApproveProviderMutation,
  useRejectProviderMutation,
  useSuspendProviderMutation,
  useGetAdminDocumentsQuery,
  useGetAdminBookingsQuery,
  useGetAdminReviewsQuery,
  useDeleteAdminReviewMutation,
  useManageCategoryMutation,
} = adminApi;

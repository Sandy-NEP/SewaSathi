import { apiSlice } from './apiSlice.js';

export const providerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    searchProviders: builder.query({
      query: (params = {}) => ({
        url: '/providers',
        params,
      }),
      providesTags: ['Provider'],
    }),
    getProviderById: builder.query({
      query: (id) => `/providers/${id}`,
      providesTags: (result, error, id) => [{ type: 'Provider', id }],
    }),
    getProviderStats: builder.query({
      query: (id) => `/providers/stats/${id}`,
      providesTags: ['Booking', 'Review'],
    }),
    getMyProviderProfile: builder.query({
      query: () => '/providers/me',
      providesTags: ['Provider', 'Verification'],
    }),
    updateMyProviderProfile: builder.mutation({
      query: (data) => ({
        url: '/providers/me',
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Provider'],
    }),
    applyProvider: builder.mutation({
      query: (applicationData) => ({
        url: '/providers/apply',
        method: 'POST',
        body: applicationData,
      }),
      invalidatesTags: ['Provider', 'Verification', 'User'],
    }),
    getMyAvailability: builder.query({
      query: () => '/availability/my-availability',
      providesTags: ['Provider'],
    }),
    updateAvailability: builder.mutation({
      query: (schedule) => ({
        url: '/availability/my-availability',
        method: 'PUT',
        body: { schedule },
      }),
      invalidatesTags: ['Provider'],
    }),
    getMyServiceAreas: builder.query({
      query: () => '/service-areas/my-areas',
      providesTags: ['Provider'],
    }),
    updateServiceAreas: builder.mutation({
      query: (areas) => ({
        url: '/service-areas/my-areas',
        method: 'PUT',
        body: { areas },
      }),
      invalidatesTags: ['Provider'],
    }),
    getVerificationStatus: builder.query({
      query: () => '/verification/status',
      providesTags: ['Verification'],
    }),
    uploadDocument: builder.mutation({
      query: (docData) => ({
        url: '/verification/documents',
        method: 'POST',
        body: docData,
      }),
      invalidatesTags: ['Verification'],
    }),
  }),
});

export const {
  useSearchProvidersQuery,
  useGetProviderByIdQuery,
  useGetProviderStatsQuery,
  useGetMyProviderProfileQuery,
  useUpdateMyProviderProfileMutation,
  useApplyProviderMutation,
  useGetMyAvailabilityQuery,
  useUpdateAvailabilityMutation,
  useGetMyServiceAreasQuery,
  useUpdateServiceAreasMutation,
  useGetVerificationStatusQuery,
  useUploadDocumentMutation,
} = providerApi;

import { apiSlice } from './apiSlice.js';

export const serviceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query({
      query: () => '/services/categories',
      providesTags: ['Category'],
    }),
    getMyServices: builder.query({
      query: () => '/services/my-services',
      providesTags: ['Service'],
    }),
    getProviderServices: builder.query({
      query: (providerId) => `/services/provider/${providerId}`,
      providesTags: ['Service'],
    }),
    createService: builder.mutation({
      query: (serviceData) => ({
        url: '/services',
        method: 'POST',
        body: serviceData,
      }),
      invalidatesTags: ['Service', 'Provider'],
    }),
    updateService: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/services/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Service', 'Provider'],
    }),
    deleteService: builder.mutation({
      query: (id) => ({
        url: `/services/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Service', 'Provider'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetMyServicesQuery,
  useGetProviderServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = serviceApi;

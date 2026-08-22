import { apiSlice } from './apiSlice.js';
import { setCredentials, logOut } from '../slices/authSlice.js';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data && data.data && data.data.token) {
            dispatch(setCredentials(data.data));
          }
        } catch (err) {}
      },
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data && data.data && data.data.token) {
            dispatch(setCredentials(data.data));
          }
        } catch (err) {}
      },
    }),
    checkSession: builder.query({
      query: () => '/auth/session',
      providesTags: ['User', 'Provider'],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.session_active && data?.data?.user) {
            dispatch(setCredentials(data.data));
          } else if (data?.data && !data.data.session_active) {
            dispatch(logOut());
          }
        } catch (err) {
          dispatch(logOut());
        }
      },
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['User', 'Provider'],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data && data.data) {
            dispatch(setCredentials(data.data));
          }
        } catch (err) {
          dispatch(logOut());
        }
      },
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(arg, { dispatch }) {
        dispatch(logOut());
      },
    }),
    updatePassword: builder.mutation({
      query: (passwords) => ({
        url: '/auth/update-password',
        method: 'PATCH',
        body: passwords,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useCheckSessionQuery,
  useGetMeQuery,
  useLogoutMutation,
  useUpdatePasswordMutation,
} = authApi;

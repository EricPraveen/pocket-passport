import type {
  DummyJsonLoginRequest,
  DummyJsonLoginResponse,
  DummyJsonMeResponse,
  DummyJsonRegisterRequest,
  DummyJsonRegisterResponse,
} from '@/features/auth/types/auth.types';
import { AUTH_REQUIRED_HEADER, baseApi } from '@/services/api/baseApi';

export const DUMMYJSON_AUTH_BASE_URL = 'https://dummyjson.com/auth';
export const DUMMYJSON_USERS_BASE_URL = 'https://dummyjson.com/users';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<DummyJsonLoginResponse, DummyJsonLoginRequest>({
      query: (credentials) => ({
        url: `${DUMMYJSON_AUTH_BASE_URL}/login`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: credentials,
      }),
    }),
    registerUser: builder.mutation<
      DummyJsonRegisterResponse,
      DummyJsonRegisterRequest
    >({
      query: (userDetails) => ({
        url: `${DUMMYJSON_USERS_BASE_URL}/add`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: userDetails,
      }),
    }),
    getCurrentUser: builder.query<DummyJsonMeResponse, void>({
      query: () => ({
        url: `${DUMMYJSON_AUTH_BASE_URL}/me`,
        method: 'GET',
        headers: {
          [AUTH_REQUIRED_HEADER]: 'true',
        },
      }),
      providesTags: ['Auth'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useRegisterUserMutation,
  useGetCurrentUserQuery,
} = authApi;

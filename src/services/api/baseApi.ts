import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { getAuthToken } from '@/services/storage';

/**
 * Header marker used internally by authenticated endpoints to opt into
 * attaching the DummyJSON Bearer token from Expo SecureStore.
 * Public endpoints (e.g. REST Countries, login) omit this header so tokens
 * are never sent to unrelated third-party APIs.
 */
export const AUTH_REQUIRED_HEADER = 'X-Requires-Auth';

/**
 * Shared RTK Query cache tag types for feature endpoints
 * (DummyJSON auth and REST Countries discovery/details).
 */
export const API_TAG_TYPES = ['Auth', 'Countries', 'CountryDetails'] as const;

export type ApiTagType = (typeof API_TAG_TYPES)[number];

/**
 * Shared base query using an empty baseUrl so injected feature APIs
 * (DummyJSON and REST Countries) can target their own distinct service URLs
 * without coupling unrelated origins into a single hardcoded baseUrl.
 */
const rawBaseQuery = fetchBaseQuery({
  baseUrl: '',
  prepareHeaders: async (headers) => {
    headers.set('Accept', 'application/json');

    const requiresAuth = headers.get(AUTH_REQUIRED_HEADER) === 'true';
    headers.delete(AUTH_REQUIRED_HEADER);

    if (requiresAuth && !headers.has('Authorization')) {
      try {
        const token = await getAuthToken();
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
      } catch {
        // Storage failures are handled explicitly by authSession; avoid throwing inside header prep.
      }
    }

    return headers;
  },
});

const dynamicBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  return rawBaseQuery(args, api, extraOptions);
};

/**
 * Centralized RTK Query API service.
 * Feature modules should extend this via `baseApi.injectEndpoints(...)`.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: dynamicBaseQuery,
  tagTypes: API_TAG_TYPES,
  endpoints: () => ({}),
});

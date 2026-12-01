import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

/**
 * Shared RTK Query cache tag types for future feature endpoints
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
  prepareHeaders: (headers) => {
    headers.set('Accept', 'application/json');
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

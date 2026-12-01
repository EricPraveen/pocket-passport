import type {
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query';

import type {
  CountryDetails,
  CountryRegion,
  CountrySummary,
  RestCountriesV5Response,
} from '@/features/countries/types/country.types';
import {
  mapRestCountriesResponseToSummaries,
  mapRestCountryToDetails,
} from '@/features/countries/utils/countryMappers';
import { baseApi } from '@/services/api/baseApi';

export const DEFAULT_REST_COUNTRIES_BASE_URL =
  'https://api.restcountries.com/countries/v5';

/**
 * Projection fields requested for country list, search, and region discovery queries
 * so summary endpoints stay compact while supplying every required CountrySummary field.
 */
export const COUNTRY_SUMMARY_RESPONSE_FIELDS = [
  'names.common',
  'names.official',
  'codes.alpha_2',
  'codes.alpha_3',
  'capitals',
  'region',
  'population',
  'flag.emoji',
  'flag.url_png',
  'flag.url_svg',
  'flag.description',
].join(',');

export const COUNTRY_DETAILS_OMIT_FIELDS = 'names.translations';
export const COUNTRIES_PAGE_LIMIT = 100;
const MAX_COUNTRIES_PAGES = 10;
const COUNTRIES_CACHE_TTL_SECONDS = 300;

export function getRestCountriesBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_REST_COUNTRIES_BASE_URL?.trim();
  if (!configured) {
    return DEFAULT_REST_COUNTRIES_BASE_URL;
  }

  return configured.replace(/\/+$/, '');
}

export function getRestCountriesApiKey(): string {
  return process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY?.trim() ?? '';
}

function createMissingApiKeyError(): FetchBaseQueryError {
  return {
    status: 'CUSTOM_ERROR',
    error:
      'REST Countries API key is not configured. Set EXPO_PUBLIC_REST_COUNTRIES_API_KEY in .env.',
  };
}

function createCountryRequestHeaders(apiKey: string): Record<string, string> {
  // Always set an explicit Authorization header without X-Requires-Auth so
  // baseApi never reads SecureStore or attaches DummyJSON user tokens.
  return {
    Authorization: `Bearer ${apiKey}`,
  };
}

type BaseQueryResult = {
  data?: unknown;
  error?: FetchBaseQueryError;
};

type BaseQueryExecutor = (
  arg: string | FetchArgs,
) => BaseQueryResult | PromiseLike<BaseQueryResult>;

async function fetchPaginatedSummaries(
  fetchWithBQ: BaseQueryExecutor,
  apiKey: string,
  buildPageUrl: (limit: number, offset: number) => string,
): Promise<{ data: CountrySummary[] } | { error: FetchBaseQueryError }> {
  const collected: CountrySummary[] = [];
  let offset = 0;

  for (let page = 0; page < MAX_COUNTRIES_PAGES; page += 1) {
    const result = await fetchWithBQ({
      url: buildPageUrl(COUNTRIES_PAGE_LIMIT, offset),
      method: 'GET',
      headers: createCountryRequestHeaders(apiKey),
    });

    if (result.error) {
      return { error: result.error };
    }

    const payload = result.data as RestCountriesV5Response | undefined;
    const pageSummaries = mapRestCountriesResponseToSummaries(payload);
    collected.push(...pageSummaries);

    const hasMore = payload?.data?.meta?.more === true;
    if (!hasMore || pageSummaries.length === 0) {
      break;
    }

    offset += pageSummaries.length;
  }

  return { data: collected };
}

export const countriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCountries: builder.query<CountrySummary[], void>({
      keepUnusedDataFor: COUNTRIES_CACHE_TTL_SECONDS,
      queryFn: async (_arg, _api, _extraOptions, fetchWithBQ) => {
        const apiKey = getRestCountriesApiKey();
        if (!apiKey) {
          return { error: createMissingApiKeyError() };
        }

        const baseUrl = getRestCountriesBaseUrl();
        return fetchPaginatedSummaries(
          fetchWithBQ as BaseQueryExecutor,
          apiKey,
          (limit, offset) =>
            `${baseUrl}?limit=${limit}&offset=${offset}&response_fields=${encodeURIComponent(
              COUNTRY_SUMMARY_RESPONSE_FIELDS,
            )}`,
        );
      },
      providesTags: (result) =>
        result
          ? [
              ...result
                .filter((country) => country.cca3.length > 0)
                .map((country) => ({
                  type: 'Countries' as const,
                  id: country.cca3,
                })),
              { type: 'Countries' as const, id: 'LIST' },
            ]
          : [{ type: 'Countries' as const, id: 'LIST' }],
    }),

    searchCountriesByName: builder.query<CountrySummary[], string>({
      keepUnusedDataFor: COUNTRIES_CACHE_TTL_SECONDS,
      queryFn: async (rawQuery, _api, _extraOptions, fetchWithBQ) => {
        const trimmed = rawQuery.trim();
        if (trimmed.length === 0) {
          return { data: [] };
        }

        const apiKey = getRestCountriesApiKey();
        if (!apiKey) {
          return { error: createMissingApiKeyError() };
        }

        const baseUrl = getRestCountriesBaseUrl();
        const url = `${baseUrl}/name?q=${encodeURIComponent(
          trimmed,
        )}&limit=${COUNTRIES_PAGE_LIMIT}&response_fields=${encodeURIComponent(
          COUNTRY_SUMMARY_RESPONSE_FIELDS,
        )}`;

        const result = await (fetchWithBQ as BaseQueryExecutor)({
          url,
          method: 'GET',
          headers: createCountryRequestHeaders(apiKey),
        });

        if (result.error) {
          if (result.error.status === 404) {
            return { data: [] };
          }
          return { error: result.error };
        }

        const payload = result.data as RestCountriesV5Response | undefined;
        return { data: mapRestCountriesResponseToSummaries(payload) };
      },
      providesTags: (_result, _error, query) => [
        { type: 'Countries' as const, id: `SEARCH-${query.trim().toLowerCase()}` },
      ],
    }),

    getCountriesByRegion: builder.query<CountrySummary[], CountryRegion>({
      keepUnusedDataFor: COUNTRIES_CACHE_TTL_SECONDS,
      queryFn: async (region, _api, _extraOptions, fetchWithBQ) => {
        const apiKey = getRestCountriesApiKey();
        if (!apiKey) {
          return { error: createMissingApiKeyError() };
        }

        const baseUrl = getRestCountriesBaseUrl();
        return fetchPaginatedSummaries(
          fetchWithBQ as BaseQueryExecutor,
          apiKey,
          (limit, offset) =>
            `${baseUrl}/region/${encodeURIComponent(
              region,
            )}?limit=${limit}&offset=${offset}&response_fields=${encodeURIComponent(
              COUNTRY_SUMMARY_RESPONSE_FIELDS,
            )}`,
        );
      },
      providesTags: (_result, _error, region) => [
        { type: 'Countries' as const, id: `REGION-${region}` },
      ],
    }),

    getCountryByCode: builder.query<CountryDetails, string>({
      keepUnusedDataFor: COUNTRIES_CACHE_TTL_SECONDS,
      queryFn: async (rawCode, _api, _extraOptions, fetchWithBQ) => {
        const normalizedCode = rawCode.trim().toUpperCase();
        if (normalizedCode.length === 0) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'Country code is required.',
            },
          };
        }

        const apiKey = getRestCountriesApiKey();
        if (!apiKey) {
          return { error: createMissingApiKeyError() };
        }

        const codeField =
          normalizedCode.length === 2 ? 'codes.alpha_2' : 'codes.alpha_3';
        const baseUrl = getRestCountriesBaseUrl();
        const url = `${baseUrl}/${codeField}/${encodeURIComponent(
          normalizedCode,
        )}?response_fields_omit=${encodeURIComponent(
          COUNTRY_DETAILS_OMIT_FIELDS,
        )}`;

        const result = await (fetchWithBQ as BaseQueryExecutor)({
          url,
          method: 'GET',
          headers: createCountryRequestHeaders(apiKey),
        });

        if (result.error) {
          return { error: result.error };
        }

        const payload = result.data as RestCountriesV5Response | undefined;
        const country = payload?.data?.objects?.[0];
        if (!country) {
          return {
            error: {
              status: 404,
              data: {
                success: false,
                data: null,
                errors: [
                  {
                    message: `Country not found for code "${normalizedCode}".`,
                    code: 'countries.not_found',
                  },
                ],
              },
            },
          };
        }

        return { data: mapRestCountryToDetails(country) };
      },
      providesTags: (_result, _error, code) => [
        { type: 'CountryDetails' as const, id: code.trim().toUpperCase() },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAllCountriesQuery,
  useLazyGetAllCountriesQuery,
  useSearchCountriesByNameQuery,
  useLazySearchCountriesByNameQuery,
  useGetCountriesByRegionQuery,
  useGetCountryByCodeQuery,
} = countriesApi;

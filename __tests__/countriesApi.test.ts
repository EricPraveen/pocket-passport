import { combineReducers, configureStore } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

import {
  COUNTRIES_PAGE_LIMIT,
  COUNTRY_DETAILS_OMIT_FIELDS,
  COUNTRY_SUMMARY_RESPONSE_FIELDS,
  DEFAULT_REST_COUNTRIES_BASE_URL,
  countriesApi,
} from '@/features/countries/api/countriesApi';
import { authReducer } from '@/features/auth/state/authSlice';
import { baseApi } from '@/services/api/baseApi';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedSecureStore = jest.mocked(SecureStore);

function createTestStore() {
  const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
  });

  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}

function createJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
    text: async () => JSON.stringify(body),
    clone: function clone() {
      return this;
    },
  } as Response;
}

function getRequestInfo(fetchCallArg: unknown): {
  url: string;
  headers: Headers;
} {
  if (fetchCallArg instanceof Request) {
    return {
      url: fetchCallArg.url,
      headers: fetchCallArg.headers,
    };
  }

  return {
    url: String(fetchCallArg),
    headers: new Headers(),
  };
}

const sampleJapan = {
  names: { common: 'Japan', official: 'Japan' },
  codes: { alpha_2: 'JP', alpha_3: 'JPN' },
  capitals: [{ name: 'Tokyo' }],
  region: 'Asia',
  population: 125836021,
  flag: {
    emoji: '🇯🇵',
    url_png: 'https://flagcdn.com/w320/jp.png',
    url_svg: 'https://flagcdn.com/jp.svg',
    description: 'The flag of Japan.',
  },
};

const sampleCanada = {
  names: { common: 'Canada', official: 'Canada' },
  codes: { alpha_2: 'CA', alpha_3: 'CAN' },
  capitals: [{ name: 'Ottawa' }],
  region: 'Americas',
  subregion: 'North America',
  continents: ['North America'],
  population: 41651653,
  area: { kilometers: 9984670 },
  timezones: ['UTC-08:00', 'UTC-05:00'],
  borders: ['USA'],
  currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
  languages: [{ name: 'English' }, { name: 'French' }],
  flag: {
    emoji: '🇨🇦',
    url_png: 'https://flagcdn.com/w320/ca.png',
    url_svg: 'https://flagcdn.com/ca.svg',
    description: 'The flag of Canada.',
  },
};

describe('countriesApi (REST Countries v5 RTK Query endpoints)', () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY;
  let activeStore: ReturnType<typeof createTestStore> | null = null;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY = 'test-rest-countries-key';
    mockedSecureStore.getItemAsync.mockResolvedValue('dummyjson-secret-token');
  });

  afterEach(async () => {
    activeStore?.dispatch(baseApi.util.resetApiState());
    activeStore = null;
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) {
      delete process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY;
    } else {
      process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY = originalApiKey;
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('fetches paginated country summaries with Bearer key, projected fields, and no DummyJSON token', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse({
          data: {
            objects: [sampleJapan],
            meta: { total: 2, count: 1, limit: 100, offset: 0, more: true },
          },
        }),
      )
      .mockResolvedValueOnce(
        createJsonResponse({
          data: {
            objects: [sampleCanada],
            meta: { total: 2, count: 1, limit: 100, offset: 1, more: false },
          },
        }),
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );

    expect(result.error).toBeUndefined();
    expect(result.data).toHaveLength(2);
    expect(result.data?.[0]?.cca3).toBe('JPN');
    expect(result.data?.[1]?.cca3).toBe('CAN');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstReq = getRequestInfo(fetchMock.mock.calls[0][0]);
    const secondReq = getRequestInfo(fetchMock.mock.calls[1][0]);

    expect(firstReq.url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}?limit=${COUNTRIES_PAGE_LIMIT}&offset=0&response_fields=${encodeURIComponent(
        COUNTRY_SUMMARY_RESPONSE_FIELDS,
      )}`,
    );
    expect(secondReq.url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}?limit=${COUNTRIES_PAGE_LIMIT}&offset=1&response_fields=${encodeURIComponent(
        COUNTRY_SUMMARY_RESPONSE_FIELDS,
      )}`,
    );
    expect(firstReq.headers.get('Authorization')).toBe(
      'Bearer test-rest-countries-key',
    );
    expect(mockedSecureStore.getItemAsync).not.toHaveBeenCalled();
  });

  it('searches countries by name with encoded query params and skips empty input without network calls', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        data: {
          objects: [sampleCanada],
          meta: { count: 1, more: false },
        },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const emptyResult = await store.dispatch(
      countriesApi.endpoints.searchCountriesByName.initiate('   '),
    );
    expect(emptyResult.data).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();

    const searchResult = await store.dispatch(
      countriesApi.endpoints.searchCountriesByName.initiate('New Zealand'),
    );
    expect(searchResult.error).toBeUndefined();
    expect(searchResult.data).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const { url } = getRequestInfo(fetchMock.mock.calls[0][0]);
    expect(url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}/name?q=New%20Zealand&limit=${COUNTRIES_PAGE_LIMIT}&response_fields=${encodeURIComponent(
        COUNTRY_SUMMARY_RESPONSE_FIELDS,
      )}`,
    );
  });

  it('returns an empty array cleanly when a name search receives HTTP 404', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn().mockResolvedValueOnce(
      createJsonResponse(
        {
          success: false,
          data: null,
          errors: [{ message: 'No countries found', code: 'countries.not_found' }],
        },
        404,
      ),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await store.dispatch(
      countriesApi.endpoints.searchCountriesByName.initiate('Atlantis'),
    );

    expect(result.error).toBeUndefined();
    expect(result.data).toEqual([]);
  });

  it('fetches countries by region cleanly', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        data: {
          objects: [sampleJapan],
          meta: { count: 1, more: false },
        },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await store.dispatch(
      countriesApi.endpoints.getCountriesByRegion.initiate('Asia'),
    );

    expect(result.error).toBeUndefined();
    expect(result.data).toHaveLength(1);
    expect(result.data?.[0]?.commonName).toBe('Japan');

    const { url } = getRequestInfo(fetchMock.mock.calls[0][0]);
    expect(url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}/region/Asia?limit=${COUNTRIES_PAGE_LIMIT}&offset=0&response_fields=${encodeURIComponent(
        COUNTRY_SUMMARY_RESPONSE_FIELDS,
      )}`,
    );
  });

  it('fetches country details by alpha_2 or alpha_3 code and handles not-found / empty codes', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse({
          data: {
            objects: [sampleCanada],
          },
        }),
      )
      .mockResolvedValueOnce(
        createJsonResponse({
          data: {
            objects: [sampleCanada],
          },
        }),
      )
      .mockResolvedValueOnce(
        createJsonResponse({
          data: {
            objects: [],
          },
        }),
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const alpha2Result = await store.dispatch(
      countriesApi.endpoints.getCountryByCode.initiate('ca'),
    );
    expect(alpha2Result.error).toBeUndefined();
    expect(alpha2Result.data?.commonName).toBe('Canada');
    expect(alpha2Result.data?.currencies[0]?.code).toBe('CAD');

    const alpha3Result = await store.dispatch(
      countriesApi.endpoints.getCountryByCode.initiate('can'),
    );
    expect(alpha3Result.error).toBeUndefined();
    expect(alpha3Result.data?.cca3).toBe('CAN');

    expect(getRequestInfo(fetchMock.mock.calls[0][0]).url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}/codes.alpha_2/CA?response_fields_omit=${COUNTRY_DETAILS_OMIT_FIELDS}`,
    );
    expect(getRequestInfo(fetchMock.mock.calls[1][0]).url).toBe(
      `${DEFAULT_REST_COUNTRIES_BASE_URL}/codes.alpha_3/CAN?response_fields_omit=${COUNTRY_DETAILS_OMIT_FIELDS}`,
    );

    const emptyObjectsResult = await store.dispatch(
      countriesApi.endpoints.getCountryByCode.initiate('ZZZ'),
    );
    expect(emptyObjectsResult.error).toMatchObject({ status: 404 });

    const blankCodeResult = await store.dispatch(
      countriesApi.endpoints.getCountryByCode.initiate('   '),
    );
    expect(blankCodeResult.error).toMatchObject({
      status: 'CUSTOM_ERROR',
      error: 'Country code is required.',
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('returns a typed configuration error when EXPO_PUBLIC_REST_COUNTRIES_API_KEY is missing', async () => {
    delete process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY;
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );

    expect(result.error).toMatchObject({ status: 'CUSTOM_ERROR' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces network failures cleanly as FETCH_ERROR', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn().mockRejectedValueOnce(new Error('Offline'));
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );

    expect(result.error).toMatchObject({ status: 'FETCH_ERROR' });
  });

  it('uses RTK Query cache to avoid duplicate network calls for identical queries', async () => {
    const store = (activeStore = createTestStore());
    const fetchMock = jest.fn().mockResolvedValue(
      createJsonResponse({
        data: {
          objects: [sampleJapan],
          meta: { count: 1, more: false },
        },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const sub1 = store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );
    await sub1;

    const sub2 = store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );
    const secondResult = await sub2;

    expect(secondResult.data).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    sub1.unsubscribe();
    sub2.unsubscribe();
  });
});

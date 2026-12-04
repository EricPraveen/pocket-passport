import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import React from 'react';
import { FlatList, Pressable } from 'react-native';

import { AppEmptyState, AppScreen } from '@/components/ui';
import {
  DUMMYJSON_AUTH_BASE_URL,
} from '@/features/auth/api/authApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { restoreAuthSession } from '@/features/auth/services/authSession';
import {
  authReducer,
  selectAuthError,
  selectAuthUser,
  selectIsAuthenticated,
  setAuthError,
} from '@/features/auth/state/authSlice';
import { completedReducer } from '@/features/completed/state/completedSlice';
import {
  DEFAULT_REST_COUNTRIES_BASE_URL,
  countriesApi,
  useGetAllCountriesQuery,
  useGetCountryByCodeQuery,
} from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import { useCountriesSearch } from '@/features/countries/hooks/useCountriesSearch';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { FavouritesErrorBanner } from '@/features/favourites/components/FavouritesErrorBanner';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import {
  addCountryToFavourites,
  loadFavouritesFromStorage,
} from '@/features/favourites/services/favouritesSession';
import {
  favouritesReducer,
  selectFavouritesPersistenceError,
  selectIsFavouritePending,
  setFavouritesPersistenceError,
} from '@/features/favourites/state/favouritesSlice';
import { FAVOURITES_STORAGE_KEY } from '@/features/favourites/storage/favouritesStorage';
import { RootNavigator } from '@/navigation/RootNavigator';
import { AuthStack } from '@/navigation/stacks/AuthStack';
import { MainStack } from '@/navigation/stacks/MainStack';
import type { FavouritesTabScreenProps } from '@/navigation/types/navigation.types';
import { baseApi } from '@/services/api/baseApi';
import { SECURE_STORAGE_KEYS } from '@/services/storage/storageKeys';
import { devVerificationReducer } from '@/store/devVerificationSlice';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import { theme, themeReducer } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
  useAppStore: jest.fn(),
}));

jest.mock('@/features/countries/api/countriesApi', () => {
  const actual = jest.requireActual(
    '@/features/countries/api/countriesApi',
  ) as typeof import('@/features/countries/api/countriesApi');
  return {
    ...actual,
    useGetAllCountriesQuery: jest.fn(),
    useGetCountryByCodeQuery: jest.fn(),
  };
});

const mockedSecureStore = jest.mocked(SecureStore);
const mockedAsyncStorage = jest.mocked(AsyncStorage);
const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseAppStore = jest.mocked(useAppStore);
const mockedUseGetAllCountriesQuery = jest.mocked(useGetAllCountriesQuery);
const mockedUseGetCountryByCodeQuery = jest.mocked(useGetCountryByCodeQuery);

function createAppTestStore() {
  const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    completed: completedReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    devVerification: devVerificationReducer,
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

function getRequestUrl(callArg: unknown): string {
  return callArg instanceof Request ? callArg.url : String(callArg);
}

type ElementNode = React.ReactElement<Record<string, unknown>>;

function collectElements(
  node: React.ReactNode,
  predicate: (el: ElementNode) => boolean,
  acc: ElementNode[] = [],
): ElementNode[] {
  if (
    !node ||
    typeof node === 'boolean' ||
    typeof node === 'string' ||
    typeof node === 'number'
  ) {
    return acc;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => collectElements(child, predicate, acc));
    return acc;
  }
  if (React.isValidElement(node)) {
    const el = node as ElementNode;
    if (predicate(el)) {
      acc.push(el);
    }
    if (el.props && 'children' in el.props) {
      collectElements(el.props.children as React.ReactNode, predicate, acc);
    }
  }
  return acc;
}

const dummyJsonUser = {
  id: 1,
  username: 'traveler',
  email: 'traveler@example.com',
  firstName: 'Maya',
  lastName: 'Perera',
  gender: 'female',
  image: 'https://dummyjson.com/icon/traveler/128',
};

const sriLankaApiObject = {
  names: {
    common: 'Sri Lanka',
    official: 'Democratic Socialist Republic of Sri Lanka',
  },
  codes: { alpha_2: 'LK', alpha_3: 'LKA' },
  capitals: [{ name: 'Sri Jayawardenepura Kotte', attributes: { primary: true } }],
  region: 'Asia',
  subregion: 'Southern Asia',
  continents: ['Asia'],
  population: 21919000,
  area: { kilometers: 65610 },
  timezones: ['UTC+05:30'],
  languages: [{ name: 'Sinhala' }, { name: 'Tamil' }],
  currencies: [{ code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' }],
  flag: {
    emoji: '🇱🇰',
    url_png: 'https://flagcdn.com/w320/lk.png',
    url_svg: 'https://flagcdn.com/lk.svg',
    description: 'Flag of Sri Lanka.',
  },
};

const canadaApiObject = {
  names: { common: 'Canada', official: 'Canada' },
  codes: { alpha_2: 'CA', alpha_3: 'CAN' },
  capitals: [{ name: 'Ottawa', attributes: { primary: true } }],
  region: 'Americas',
  subregion: 'North America',
  continents: ['North America'],
  population: 41651653,
  area: { kilometers: 9984670 },
  timezones: ['UTC-05:00'],
  languages: [{ name: 'English' }, { name: 'French' }],
  currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
  flag: {
    emoji: '🇨🇦',
    url_png: 'https://flagcdn.com/w320/ca.png',
    url_svg: 'https://flagcdn.com/ca.svg',
    description: 'Flag of Canada.',
  },
};

describe('Core Assignment Flow Integration Tests', () => {
  const originalFetch = globalThis.fetch;
  const originalApiKey = process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY;

  let store: ReturnType<typeof createAppTestStore>;
  let secureMemory: Map<string, string>;
  let asyncMemory: Map<string, string>;
  let stateSlots: unknown[];
  let effectSlots: { deps?: unknown[]; cleanup?: void | (() => void) }[];
  let hookIndex: number;
  let effectIndex: number;

  function bindStoreHooks(targetStore: ReturnType<typeof createAppTestStore>): void {
    mockedUseAppDispatch.mockImplementation(() => targetStore.dispatch);
    mockedUseAppStore.mockImplementation(
      () => targetStore as unknown as ReturnType<typeof useAppStore>,
    );
    mockedUseAppSelector.mockImplementation((selector) =>
      selector(targetStore.getState() as never),
    );
    mockedUseGetAllCountriesQuery.mockImplementation(() => {
      const entry = countriesApi.endpoints.getAllCountries.select()(
        targetStore.getState(),
      );
      return {
        data: entry.data,
        isLoading: entry.isLoading,
        isFetching: entry.isLoading,
        isError: entry.isError,
        error: entry.error,
        refetch: jest.fn(),
      } as unknown as ReturnType<typeof useGetAllCountriesQuery>;
    });
    mockedUseGetCountryByCodeQuery.mockImplementation((code) => {
      const entry = countriesApi.endpoints.getCountryByCode.select(
        String(code),
      )(targetStore.getState());
      return {
        data: entry.data,
        isLoading: entry.isLoading,
        isFetching: entry.isLoading,
        isError: entry.isError,
        error: entry.error,
        refetch: jest.fn(),
      } as unknown as ReturnType<typeof useGetCountryByCodeQuery>;
    });
  }

  function runWithHooks<T>(fn: () => T): T {
    hookIndex = 0;
    effectIndex = 0;
    return fn();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });

    process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY = 'synthetic-test-api-key';
    secureMemory = new Map<string, string>();
    asyncMemory = new Map<string, string>();
    stateSlots = [];
    effectSlots = [];
    hookIndex = 0;
    effectIndex = 0;

    store = createAppTestStore();
    bindStoreHooks(store);

    mockedSecureStore.getItemAsync.mockImplementation(
      async (key) => secureMemory.get(key) ?? null,
    );
    mockedSecureStore.setItemAsync.mockImplementation(async (key, value) => {
      secureMemory.set(key, value);
    });
    mockedSecureStore.deleteItemAsync.mockImplementation(async (key) => {
      secureMemory.delete(key);
    });

    mockedAsyncStorage.getItem.mockImplementation(
      async (key) => asyncMemory.get(key) ?? null,
    );
    mockedAsyncStorage.setItem.mockImplementation(async (key, value) => {
      asyncMemory.set(key, value);
    });
    mockedAsyncStorage.removeItem.mockImplementation(async (key) => {
      asyncMemory.delete(key);
    });

    jest
      .spyOn(React, 'useState')
      .mockImplementation(((initialState: unknown) => {
        const currentIndex = hookIndex++;
        if (!(currentIndex in stateSlots)) {
          stateSlots[currentIndex] =
            typeof initialState === 'function'
              ? (initialState as () => unknown)()
              : initialState;
        }
        const setState = (updater: unknown) => {
          stateSlots[currentIndex] =
            typeof updater === 'function'
              ? (updater as (prev: unknown) => unknown)(
                  stateSlots[currentIndex],
                )
              : updater;
        };
        return [stateSlots[currentIndex], setState];
      }) as typeof React.useState);

    jest.spyOn(React, 'useEffect').mockImplementation((effect, deps) => {
      const idx = effectIndex++;
      const prev = effectSlots[idx];
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps?.[i]));

      if (changed) {
        if (typeof prev?.cleanup === 'function') {
          prev.cleanup();
        }
        const cleanup = effect();
        effectSlots[idx] = { deps: deps ? [...deps] : undefined, cleanup };
      }
    });

    jest.spyOn(React, 'useMemo').mockImplementation((factory) => factory());
    jest.spyOn(React, 'useCallback').mockImplementation((fn) => fn);
    jest.spyOn(React, 'useContext').mockReturnValue(theme);
  });

  afterEach(async () => {
    for (const slot of effectSlots) {
      if (typeof slot.cleanup === 'function') {
        slot.cleanup();
      }
    }
    store.dispatch(baseApi.util.resetApiState());
    globalThis.fetch = originalFetch;
    if (originalApiKey === undefined) {
      delete process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY;
    } else {
      process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY = originalApiKey;
    }
    jest.useRealTimers();
    jest.restoreAllMocks();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('Flow 1 (Authentication): gates RootNavigator cleanly from unauthenticated login to authenticated MainStack and back on logout', async () => {
    const fetchMock = jest.fn(async (input: unknown) => {
      const url = getRequestUrl(input);
      if (url === `${DUMMYJSON_AUTH_BASE_URL}/login`) {
        return createJsonResponse({
          ...dummyJsonUser,
          accessToken: 'synthetic-jwt-token',
          refreshToken: 'synthetic-refresh-token',
        });
      }
      return createJsonResponse({ message: 'Unexpected URL' }, 404);
    });
    globalThis.fetch = fetchMock as typeof fetch;

    // 1. Initializing state on startup shows AppScreen loader
    const initialTree = runWithHooks(() => RootNavigator());
    expect(initialTree.type).toBe(AppScreen);

    // Finish startup restoration with no saved token -> unauthenticated -> AuthStack
    await restoreAuthSession(store.dispatch);
    expect(selectIsAuthenticated(store.getState())).toBe(false);
    expect(runWithHooks(() => RootNavigator()).type).toBe(AuthStack);

    // 2. Real useAuth hook logs in with synthetic test credentials
    const authHook = runWithHooks(() => useAuth());
    const loginResult = await authHook.login({
      username: 'traveler',
      password: 'synthetic-password',
    });

    expect(loginResult.success).toBe(true);
    expect(secureMemory.get(SECURE_STORAGE_KEYS.authAccessToken)).toBe(
      'synthetic-jwt-token',
    );
    expect(selectAuthUser(store.getState())?.username).toBe('traveler');
    expect(JSON.stringify(store.getState().auth)).not.toContain(
      'synthetic-jwt-token',
    );
    expect(runWithHooks(() => RootNavigator()).type).toBe(MainStack);

    // Cover error clearing selector/actions and logout reset
    store.dispatch(setAuthError('Temporary banner'));
    expect(selectAuthError(store.getState())).toBe('Temporary banner');
    runWithHooks(() => useAuth()).clearError();
    expect(selectAuthError(store.getState())).toBeNull();

    await runWithHooks(() => useAuth()).logout();
    expect(secureMemory.has(SECURE_STORAGE_KEYS.authAccessToken)).toBe(false);
    expect(selectIsAuthenticated(store.getState())).toBe(false);
    expect(runWithHooks(() => RootNavigator()).type).toBe(AuthStack);
  });

  it('Flow 2 (Country Discovery -> Smart Search -> Region Filter -> Country Details): queries API once, filters locally with debounce, and loads details by cca2', async () => {
    const fetchMock = jest.fn(async (input: unknown) => {
      const url = getRequestUrl(input);
      if (url.startsWith(`${DEFAULT_REST_COUNTRIES_BASE_URL}?`)) {
        return createJsonResponse({
          data: {
            objects: [sriLankaApiObject, canadaApiObject],
            meta: { total: 2, count: 2, limit: 100, offset: 0, more: false },
          },
        });
      }
      if (url.startsWith(`${DEFAULT_REST_COUNTRIES_BASE_URL}/codes.alpha_2/LK`)) {
        return createJsonResponse({
          data: {
            objects: [sriLankaApiObject],
          },
        });
      }
      return createJsonResponse({ errors: [{ message: 'Not found' }] }, 404);
    });
    globalThis.fetch = fetchMock as typeof fetch;

    // Step 1: Fetch all countries via RTK Query endpoint
    const listSub = store.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );
    const listResponse = await listSub;
    expect(listResponse.data).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Step 2: Apply 300ms debounced search + region chip filtering without firing extra requests
    let searchHook = runWithHooks(() => useCountriesSearch(listResponse.data));
    searchHook.setSelectedRegion('Asia');
    searchHook.setSearchQuery('kotte');
    searchHook = runWithHooks(() => useCountriesSearch(listResponse.data));
    expect(searchHook.filteredCountries).toHaveLength(1); // Not filtered by 'kotte' before 300ms

    jest.advanceTimersByTime(300);
    searchHook = runWithHooks(() => useCountriesSearch(listResponse.data));
    expect(searchHook.filteredCountries.map((c) => c.cca2)).toEqual(['LK']);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Step 3: Navigate with cca2 -> fetch details by country code
    const selectedCode = searchHook.filteredCountries[0].cca2;
    const detailsSub = store.dispatch(
      countriesApi.endpoints.getCountryByCode.initiate(selectedCode),
    );
    const detailsResponse = await detailsSub;
    expect(detailsResponse.data?.commonName).toBe('Sri Lanka');
    expect(detailsResponse.data?.capitals).toEqual([
      'Sri Jayawardenepura Kotte',
    ]);
    expect(detailsResponse.data?.currencies[0]?.code).toBe('LKR');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    listSub.unsubscribe();
    detailsSub.unsubscribe();
  });

  it('Flow 3 (Persistent Favourites): synchronizes add/remove across hooks, AsyncStorage, empty FavouritesScreen, and fresh-store restart', async () => {
    const fetchMock = jest.fn(async () =>
      createJsonResponse({
        data: {
          objects: [sriLankaApiObject, canadaApiObject],
          meta: { more: false },
        },
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    await loadFavouritesFromStorage(store.dispatch);

    // 1. Toggle favourite ON via useFavourites() (shared across Home & Details)
    const favHook = runWithHooks(() => useFavourites());
    const toggleOn = await favHook.toggleFavourite('lk');
    expect(toggleOn).toEqual({
      success: true,
      isFavourite: true,
      error: null,
    });
    expect(runWithHooks(() => useFavourites()).isFavourite('LK')).toBe(true);
    expect(asyncMemory.get(FAVOURITES_STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, countryCodes: ['LK'] }),
    );

    // Adding the same country again is a no-op with zero redundant AsyncStorage writes
    const setItemCallsAfterFirstAdd = mockedAsyncStorage.setItem.mock.calls.length;
    await addCountryToFavourites(store.dispatch, store.getState, 'LK');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledTimes(
      setItemCallsAfterFirstAdd,
    );

    // Verify FavouritesErrorBanner dismisses persistence errors cleanly
    store.dispatch(setFavouritesPersistenceError('Save error banner'));
    expect(selectFavouritesPersistenceError(store.getState())).toBe(
      'Save error banner',
    );
    const banner = FavouritesErrorBanner({
      message: selectFavouritesPersistenceError(store.getState()),
      onDismiss: runWithHooks(() => useFavourites()).clearPersistenceError,
    });
    const dismissButton = collectElements(
      banner,
      (el) => el.type === Pressable,
    )[0];
    (dismissButton.props.onPress as () => void)();
    expect(selectFavouritesPersistenceError(store.getState())).toBeNull();
    expect(selectIsFavouritePending(store.getState(), 'LK')).toBe(false);

    // 2. Simulate app restart with a fresh Redux store restoring saved favourites from AsyncStorage
    const restartedStore = createAppTestStore();
    bindStoreHooks(restartedStore);
    const countrySub = restartedStore.dispatch(
      countriesApi.endpoints.getAllCountries.initiate(),
    );
    await countrySub;
    const restored = await loadFavouritesFromStorage(restartedStore.dispatch);
    expect(restored.countryCodes).toEqual(['LK']);
    expect(runWithHooks(() => useFavourites()).isFavourite('LK')).toBe(true);

    // Saved country appears on FavouritesScreen with CountryCard before removal
    const mockNavigate = jest.fn();
    const favScreenNavigation = {
      navigate: mockNavigate,
    } as unknown as FavouritesTabScreenProps['navigation'];
    const favScreenRoute = {
      key: 'FavouritesTab-flow',
      name: 'FavouritesTab',
      params: undefined,
    } as FavouritesTabScreenProps['route'];

    stateSlots = [];
    const populatedScreenTree = runWithHooks(() =>
      FavouritesScreen({
        navigation: favScreenNavigation,
        route: favScreenRoute,
      }),
    );
    const list = collectElements(
      populatedScreenTree,
      (el) => el.type === FlatList,
    )[0];
    const displayedCountries = list.props.data as CountrySummary[];
    expect(displayedCountries.map((c) => c.cca2)).toEqual(['LK']);
    const renderItem = list.props.renderItem as (info: {
      item: CountrySummary;
      index: number;
    }) => React.JSX.Element;
    expect(renderItem({ item: displayedCountries[0], index: 0 }).type).toBe(
      CountryCard,
    );

    // 3. Remove from favourites -> updates Redux & AsyncStorage and triggers FavouritesScreen empty state
    await runWithHooks(() => useFavourites()).removeFavouriteCountry('LK');
    expect(asyncMemory.get(FAVOURITES_STORAGE_KEY)).toBe(
      JSON.stringify({ version: 1, countryCodes: [] }),
    );
    expect(runWithHooks(() => useFavourites()).isFavourite('LK')).toBe(false);

    stateSlots = [];
    const screenTree = runWithHooks(() =>
      FavouritesScreen({
        navigation: favScreenNavigation,
        route: favScreenRoute,
      }),
    );

    const emptyStates = collectElements(
      screenTree,
      (el) => el.type === AppEmptyState,
    );
    expect(emptyStates).toHaveLength(1);
    expect(emptyStates[0].props.title).toBe('No favourites yet');

    countrySub.unsubscribe();
    restartedStore.dispatch(baseApi.util.resetApiState());
  });
});

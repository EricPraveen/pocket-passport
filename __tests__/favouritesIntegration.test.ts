import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { FlatList, Pressable, type GestureResponderEvent } from 'react-native';

import {
  AppEmptyState,
  AppErrorState,
  AppLoader,
  AppText,
  type AppEmptyStateProps,
  type AppErrorStateProps,
} from '@/components/ui';
import { authReducer } from '@/features/auth/state/authSlice';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import {
  addCountryToFavourites,
  loadFavouritesFromStorage,
  removeCountryFromFavourites,
  toggleCountryFavourite,
} from '@/features/favourites/services/favouritesSession';
import {
  favouritesReducer,
  selectIsFavouriteCountry,
} from '@/features/favourites/state/favouritesSlice';
import { FAVOURITES_STORAGE_KEY } from '@/features/favourites/storage/favouritesStorage';
import type { FavouritesTabScreenProps } from '@/navigation/types/navigation.types';
import { baseApi } from '@/services/api/baseApi';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('@/features/countries/api/countriesApi', () => ({
  useGetAllCountriesQuery: jest.fn(),
}));

jest.mock('@/features/favourites/hooks/useFavourites', () => ({
  useFavourites: jest.fn(),
}));

const mockedAsyncStorage = jest.mocked(AsyncStorage);
const mockedUseGetAllCountriesQuery = jest.mocked(useGetAllCountriesQuery);
const mockedUseFavourites = jest.mocked(useFavourites);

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

function createFavouritesStore() {
  const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    favourites: favouritesReducer,
  });

  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}

const countryFixtures: CountrySummary[] = [
  {
    cca2: 'LK',
    cca3: 'LKA',
    commonName: 'Sri Lanka',
    officialName: 'Democratic Socialist Republic of Sri Lanka',
    capital: 'Sri Jayawardenepura Kotte',
    region: 'Asia',
    population: 21919000,
    flagEmoji: '🇱🇰',
    flagPngUrl: 'https://flagcdn.com/w320/lk.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Sri Lanka',
  },
  {
    cca2: 'JP',
    cca3: 'JPN',
    commonName: 'Japan',
    officialName: 'Japan',
    capital: 'Tokyo',
    region: 'Asia',
    population: 125836021,
    flagEmoji: '🇯🇵',
    flagPngUrl: 'https://flagcdn.com/w320/jp.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Japan',
  },
];

describe('Favourites synchronization, FavouriteButton, and FavouritesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(React, 'useState').mockImplementation((
      (initial: unknown) => [
        typeof initial === 'function' ? (initial as () => unknown)() : initial,
        jest.fn(),
      ]
    ) as unknown as typeof React.useState);
    jest.spyOn(React, 'useMemo').mockImplementation((factory) => factory());
    jest.spyOn(React, 'useCallback').mockImplementation((fn) => fn);
    jest.spyOn(React, 'useContext').mockReturnValue(theme);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('restores favourites on initialization and keeps Redux + AsyncStorage synchronized across screens', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ version: 1, countryCodes: ['LK'] }),
    );
    mockedAsyncStorage.setItem.mockResolvedValue();

    const store = createFavouritesStore();

    const loadResult = await loadFavouritesFromStorage(store.dispatch);
    expect(loadResult.success).toBe(true);
    expect(selectIsFavouriteCountry(store.getState(), 'LK')).toBe(true);
    expect(selectIsFavouriteCountry(store.getState(), 'JP')).toBe(false);

    // Add from Home or Country Details via shared service
    const addResult = await addCountryToFavourites(
      store.dispatch,
      store.getState,
      'JP',
    );
    expect(addResult).toEqual({
      success: true,
      isFavourite: true,
      error: null,
    });
    expect(selectIsFavouriteCountry(store.getState(), 'JP')).toBe(true);
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify({ version: 1, countryCodes: ['LK', 'JP'] }),
    );

    // Toggle off removes cleanly across all consumers of Redux favourites slice
    const toggleResult = await toggleCountryFavourite(
      store.dispatch,
      store.getState,
      'LK',
    );
    expect(toggleResult).toEqual({
      success: true,
      isFavourite: false,
      error: null,
    });
    expect(selectIsFavouriteCountry(store.getState(), 'LK')).toBe(false);
    expect(selectIsFavouriteCountry(store.getState(), 'JP')).toBe(true);
  });

  it('rolls back Redux state and records persistenceError if AsyncStorage write fails', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ version: 1, countryCodes: ['LK'] }),
    );
    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Disk full'));

    const store = createFavouritesStore();
    await loadFavouritesFromStorage(store.dispatch);

    const result = await removeCountryFromFavourites(
      store.dispatch,
      store.getState,
      'LK',
    );

    expect(result.success).toBe(false);
    expect(result.isFavourite).toBe(true);
    expect(store.getState().favourites.countryCodes).toEqual(['LK']);
    expect(store.getState().favourites.persistenceError).toContain(
      'Could not save',
    );
  });

  it('FavouriteButton reflects active state, stops event propagation, and toggles without triggering card navigation', () => {
    const mockToggle = jest.fn();
    mockedUseFavourites.mockReturnValue({
      countryCodes: ['LK'],
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isFavourite: (code: string) => code.toUpperCase() === 'LK',
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: mockToggle,
      reloadFavourites: jest.fn(),
      clearPersistenceError: jest.fn(),
    });

    const tree = FavouriteButton({
      countryCode: 'LK',
      countryName: 'Sri Lanka',
      showLabel: true,
    });

    const pressable = collectElements(tree, (el) => el.type === Pressable)[0];
    expect(pressable.props.accessibilityLabel).toBe(
      'Remove Sri Lanka from favourites',
    );
    expect(pressable.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });

    const texts = collectElements(tree, (el) => el.type === AppText).map((el) =>
      String(el.props.children),
    );
    expect(texts).toContain('Saved');

    const stopPropagation = jest.fn();
    (
      pressable.props.onPress as (event?: GestureResponderEvent) => void
    )({ stopPropagation } as unknown as GestureResponderEvent);

    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(mockToggle).toHaveBeenCalledWith('LK');
  });

  it('FavouritesScreen renders loading, error+retry, empty+explore, saved list, and offline fallback states', () => {
    const mockNavigate = jest.fn();
    const mockReload = jest.fn();
    const mockRefetchCountries = jest.fn();
    const navigation = {
      navigate: mockNavigate,
    } as unknown as FavouritesTabScreenProps['navigation'];
    const route = {
      key: 'Favourites-test',
      name: 'FavouritesTab',
      params: undefined,
    } as FavouritesTabScreenProps['route'];

    mockedUseGetAllCountriesQuery.mockReturnValue({
      data: countryFixtures,
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: mockRefetchCountries,
    } as unknown as ReturnType<typeof useGetAllCountriesQuery>);

    // 1. Loading / not initialized -> does not flash empty state
    mockedUseFavourites.mockReturnValue({
      countryCodes: [],
      isLoading: true,
      isInitialized: false,
      loadError: null,
      persistenceError: null,
      isFavourite: () => false,
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: jest.fn(),
      reloadFavourites: mockReload,
      clearPersistenceError: jest.fn(),
    });

    let tree = FavouritesScreen({ navigation, route });
    expect(collectElements(tree, (el) => el.type === AppLoader)).toHaveLength(1);
    expect(
      collectElements(tree, (el) => el.type === AppEmptyState),
    ).toHaveLength(0);

    // 2. Read error -> retry calls reloadFavourites
    mockedUseFavourites.mockReturnValue({
      countryCodes: [],
      isLoading: false,
      isInitialized: true,
      loadError: 'Unable to load saved favourite countries from local storage.',
      persistenceError: null,
      isFavourite: () => false,
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: jest.fn(),
      reloadFavourites: mockReload,
      clearPersistenceError: jest.fn(),
    });

    tree = FavouritesScreen({ navigation, route });
    const errorProps = collectElements(
      tree,
      (el) => el.type === AppErrorState,
    )[0].props as unknown as AppErrorStateProps;
    errorProps.onRetry?.();
    expect(mockReload).toHaveBeenCalledTimes(1);

    // 3. Empty state -> Explore Countries navigates to HomeTab -> Home
    mockedUseFavourites.mockReturnValue({
      countryCodes: [],
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isFavourite: () => false,
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: jest.fn(),
      reloadFavourites: mockReload,
      clearPersistenceError: jest.fn(),
    });

    tree = FavouritesScreen({ navigation, route });
    const emptyProps = collectElements(
      tree,
      (el) => el.type === AppEmptyState,
    )[0].props as unknown as AppEmptyStateProps;
    expect(emptyProps.title).toBe('No favourites yet');
    emptyProps.onAction?.();
    expect(mockNavigate).toHaveBeenCalledWith('HomeTab', { screen: 'Home' });

    // 4. Saved countries list -> navigates to CountryDetails with cca2 only
    mockedUseFavourites.mockReturnValue({
      countryCodes: ['LK', 'XX'],
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isFavourite: (code: string) => ['LK', 'XX'].includes(code),
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: jest.fn(),
      reloadFavourites: mockReload,
      clearPersistenceError: jest.fn(),
    });

    tree = FavouritesScreen({ navigation, route });
    const list = collectElements(tree, (el) => el.type === FlatList)[0];
    const items = list.props.data as CountrySummary[];
    expect(items.map((c) => c.cca2)).toEqual(['LK']);

    const renderItem = list.props.renderItem as (info: {
      item: CountrySummary;
      index: number;
    }) => React.JSX.Element;
    const card = renderItem({ item: countryFixtures[0], index: 0 });
    expect(card.type).toBe(CountryCard);
    (card.props.onPress as (code: string) => void)('LK');
    expect(mockNavigate).toHaveBeenCalledWith('HomeTab', {
      screen: 'CountryDetails',
      params: { countryCode: 'LK' },
    });

    // Unresolved offline fallback row renders for saved codes without API match
    const footer = list.props.ListFooterComponent as React.JSX.Element;
    const footerTexts = collectElements(
      footer,
      (el) => el.type === AppText,
    ).map((el) => String(el.props.children));
    expect(footerTexts).toContain('XX');
  });
});

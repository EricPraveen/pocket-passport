import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import React from 'react';
import { FlatList, Pressable } from 'react-native';

import {
  AppButton,
  AppEmptyState,
  AppErrorState,
  AppLoader,
  AppText,
  ConfirmDialog,
  type AppButtonProps,
  type AppEmptyStateProps,
  type AppErrorStateProps,
} from '@/components/ui';
import { authReducer } from '@/features/auth/state/authSlice';
import { CompletedCountryAction } from '@/features/completed/components/CompletedCountryAction';
import { CompletedCountryByCodeCard } from '@/features/completed/components/CompletedCountryByCodeCard';
import { RemoveCompletedButton } from '@/features/completed/components/RemoveCompletedButton';
import { useCompletedCountries } from '@/features/completed/hooks/useCompletedCountries';
import { CompletedCountriesScreen } from '@/features/completed/screens/CompletedCountriesScreen';
import {
  loadCompletedCountriesFromStorage,
  markCountryCompleted,
  removeCountryFromCompleted,
} from '@/features/completed/services/completedSession';
import {
  completedReducer,
  selectCompletedCount,
  selectCompletedCountryCodes,
  selectCompletedPersistenceError,
  selectIsCountryCompleted,
} from '@/features/completed/state/completedSlice';
import { COMPLETED_STORAGE_KEY } from '@/features/completed/storage/completedStorage';
import {
  useGetAllCountriesQuery,
  useGetCountryByCodeQuery,
} from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type {
  CountryDetails,
  CountrySummary,
} from '@/features/countries/types/country.types';
import {
  favouritesReducer,
  initializeFavourites,
  selectFavouriteCountryCodes,
} from '@/features/favourites/state/favouritesSlice';
import { BottomTabNavigator } from '@/navigation/tabs/BottomTabNavigator';
import type { CompletedTabScreenProps } from '@/navigation/types/navigation.types';
import { baseApi } from '@/services/api/baseApi';
import { darkColors, darkTheme, lightTheme, themeReducer } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('@/features/countries/api/countriesApi', () => ({
  useGetAllCountriesQuery: jest.fn(),
  useGetCountryByCodeQuery: jest.fn(),
}));

jest.mock('@/features/completed/hooks/useCompletedCountries', () => ({
  useCompletedCountries: jest.fn(),
}));

const mockedAsyncStorage = jest.mocked(AsyncStorage);
const mockedUseGetAllCountriesQuery = jest.mocked(useGetAllCountriesQuery);
const mockedUseGetCountryByCodeQuery = jest.mocked(useGetCountryByCodeQuery);
const mockedUseCompletedCountries = jest.mocked(useCompletedCountries);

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

function getAllTextValues(tree: React.ReactNode): string[] {
  return collectElements(tree, (el) => el.type === AppText).map((el) =>
    String(el.props.children),
  );
}

function createCompletedTestStore() {
  const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    completed: completedReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
  });

  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}

const countryFixtures: CountrySummary[] = [
  {
    cca2: 'JP',
    cca3: 'JPN',
    commonName: 'Japan',
    officialName: 'Japan',
    capital: 'Tokyo',
    region: 'Asia',
    population: 125800000,
    flagEmoji: '🇯🇵',
    flagPngUrl: 'https://flagcdn.com/w320/jp.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Japan',
  },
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
];

const canadaDetailsFixture: CountryDetails = {
  cca2: 'CA',
  cca3: 'CAN',
  commonName: 'Canada',
  officialName: 'Canada',
  capital: 'Ottawa',
  capitals: ['Ottawa'],
  region: 'Americas',
  subregion: 'Northern America',
  continents: ['North America'],
  population: 40000000,
  areaKm2: 9984670,
  flagEmoji: '🇨🇦',
  flagPngUrl: 'https://flagcdn.com/w320/ca.png',
  flagSvgUrl: null,
  flagAlt: 'Flag of Canada',
  languages: ['English', 'French'],
  currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
  timezones: ['UTC-05:00'],
  borders: ['USA'],
  callingCodes: ['+1'],
  tlds: ['.ca'],
  landlocked: false,
  independent: true,
  unMember: true,
  description: null,
  coatOfArmsUrl: null,
  coordinates: null,
  maps: { googleMaps: null, openStreetMaps: null },
};

describe('Completed Countries session, navigation, details action & screen integration', () => {
  let stateSlots: unknown[] = [];
  let hookIndex = 0;

  beforeEach(() => {
    jest.clearAllMocks();
    stateSlots = [];
    hookIndex = 0;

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

    jest
      .spyOn(React, 'useCallback')
      .mockImplementation(((fn: unknown) => fn) as typeof React.useCallback);
    jest
      .spyOn(React, 'useMemo')
      .mockImplementation(((factory: () => unknown) =>
        factory()) as typeof React.useMemo);
    jest.spyOn(React, 'useContext').mockReturnValue(lightTheme);
    mockedUseGetAllCountriesQuery.mockReturnValue({
      data: countryFixtures,
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useGetAllCountriesQuery>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('persists, prevents duplicates, rolls back on write error, restores on restart, and isolates favourites', async () => {
    const store = createCompletedTestStore();
    store.dispatch(initializeFavourites(['JP']));

    // Cold startup restore
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ version: 1, countryCodes: ['JP'] }),
    );
    const loaded = await loadCompletedCountriesFromStorage(store.dispatch);
    expect(loaded.success).toBe(true);
    expect(selectCompletedCountryCodes(store.getState())).toEqual(['JP']);
    expect(selectIsCountryCompleted(store.getState(), 'JP')).toBe(true);

    // Duplicate mark is a safe no-op with zero extra writes
    await markCountryCompleted(store.dispatch, store.getState, 'jp');
    expect(mockedAsyncStorage.setItem).not.toHaveBeenCalled();

    // Mark another country -> persists cleanly
    mockedAsyncStorage.setItem.mockResolvedValueOnce();
    await markCountryCompleted(store.dispatch, store.getState, 'LK');
    expect(selectCompletedCountryCodes(store.getState())).toEqual(['JP', 'LK']);
    expect(selectCompletedCount(store.getState())).toBe(2);
    expect(mockedAsyncStorage.setItem).toHaveBeenLastCalledWith(
      COMPLETED_STORAGE_KEY,
      JSON.stringify({ version: 1, countryCodes: ['JP', 'LK'] }),
    );

    // Roll back on AsyncStorage write failure
    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Disk full'));
    const failedResult = await removeCountryFromCompleted(
      store.dispatch,
      store.getState,
      'LK',
    );
    expect(failedResult.success).toBe(false);
    expect(selectCompletedCountryCodes(store.getState())).toEqual(['JP', 'LK']);
    expect(selectCompletedPersistenceError(store.getState())).toBeTruthy();

    // Remove JP -> leaves LK in Completed and leaves JP intact in Favourites
    mockedAsyncStorage.setItem.mockResolvedValueOnce();
    await removeCountryFromCompleted(store.dispatch, store.getState, 'JP');
    expect(selectCompletedCountryCodes(store.getState())).toEqual(['LK']);
    expect(selectFavouriteCountryCodes(store.getState())).toEqual(['JP']);

    // Simulated restart with fresh Redux store restores persisted Completed list
    const restartedStore = createCompletedTestStore();
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ version: 1, countryCodes: ['LK'] }),
    );
    await loadCompletedCountriesFromStorage(restartedStore.dispatch);
    expect(selectCompletedCountryCodes(restartedStore.getState())).toEqual([
      'LK',
    ]);
  });

  it('CompletedCountryAction toggles between Mark as Completed, Already Completed, and confirmed Remove', async () => {
    const mockMark = jest.fn().mockResolvedValue({
      success: true,
      isCompleted: true,
      error: null,
    });
    const mockRemove = jest.fn().mockResolvedValue({
      success: true,
      isCompleted: false,
      error: null,
    });

    // 1. Initially not completed -> shows "Mark as Completed"
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: [],
      completedCount: 0,
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isCompleted: () => false,
      isPending: () => false,
      markAsCompleted: mockMark,
      removeCompleted: mockRemove,
      reloadCompleted: jest.fn(),
      clearPersistenceError: jest.fn(),
    });

    const initialTree = CompletedCountryAction({
      countryCode: 'JP',
      countryName: 'Japan',
    });
    const markBtn = collectElements(
      initialTree,
      (el) => el.type === AppButton && el.props.title === 'Mark as Completed',
    )[0].props as unknown as AppButtonProps;
    expect(markBtn.leadingIcon).toBe('check-circle');
    markBtn.onPress();
    expect(mockMark).toHaveBeenCalledWith('JP');

    // 2. When already completed -> shows "Already Completed" status & confirmation-gated Remove
    stateSlots = [];
    hookIndex = 0;
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: ['JP'],
      completedCount: 1,
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isCompleted: () => true,
      isPending: () => false,
      markAsCompleted: mockMark,
      removeCompleted: mockRemove,
      reloadCompleted: jest.fn(),
      clearPersistenceError: jest.fn(),
    });

    const completedTree = CompletedCountryAction({
      countryCode: 'JP',
      countryName: 'Japan',
    });
    const statusBtn = collectElements(
      completedTree,
      (el) => el.type === AppButton && el.props.title === 'Already Completed',
    )[0];
    expect(statusBtn).toBeTruthy();

    const removeBtn = collectElements(
      completedTree,
      (el) => el.type === AppButton && el.props.title === 'Remove',
    )[0].props as unknown as AppButtonProps;
    removeBtn.onPress();

    hookIndex = 0;
    const confirmOpenTree = CompletedCountryAction({
      countryCode: 'JP',
      countryName: 'Japan',
    });
    const dialog = collectElements(
      confirmOpenTree,
      (el) => el.type === ConfirmDialog,
    )[0];
    expect(dialog.props.visible).toBe(true);
    expect(String(dialog.props.message)).toContain('Japan');

    await (dialog.props.onConfirm as () => Promise<void>)();
    expect(mockRemove).toHaveBeenCalledWith('JP');
  });

  it('CompletedCountriesScreen displays list, live count, navigation, empty state, and by-code fallback', async () => {
    const mockNavigate = jest.fn();
    const mockRemove = jest.fn().mockResolvedValue({
      success: true,
      isCompleted: false,
      error: null,
    });
    const mockReload = jest.fn();

    const screenProps = {
      navigation: {
        navigate: mockNavigate,
      } as unknown as CompletedTabScreenProps['navigation'],
      route: {
        key: 'CompletedTab-test',
        name: 'CompletedTab',
        params: undefined,
      } as CompletedTabScreenProps['route'],
    };

    // Loading state
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: [],
      completedCount: 0,
      isLoading: true,
      isInitialized: false,
      loadError: null,
      persistenceError: null,
      isCompleted: () => false,
      isPending: () => false,
      markAsCompleted: jest.fn(),
      removeCompleted: mockRemove,
      reloadCompleted: mockReload,
      clearPersistenceError: jest.fn(),
    });
    expect(
      collectElements(
        CompletedCountriesScreen(screenProps),
        (el) => el.type === AppLoader,
      ),
    ).toHaveLength(1);

    // Storage read error state with Retry
    stateSlots = [];
    hookIndex = 0;
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: [],
      completedCount: 0,
      isLoading: false,
      isInitialized: true,
      loadError: 'Read failure',
      persistenceError: null,
      isCompleted: () => false,
      isPending: () => false,
      markAsCompleted: jest.fn(),
      removeCompleted: mockRemove,
      reloadCompleted: mockReload,
      clearPersistenceError: jest.fn(),
    });
    const errEl = collectElements(
      CompletedCountriesScreen(screenProps),
      (el) => el.type === AppErrorState,
    )[0].props as unknown as AppErrorStateProps;
    errEl.onRetry?.();
    expect(mockReload).toHaveBeenCalledTimes(1);

    // Empty state + Explore Countries navigation
    stateSlots = [];
    hookIndex = 0;
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: [],
      completedCount: 0,
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isCompleted: () => false,
      isPending: () => false,
      markAsCompleted: jest.fn(),
      removeCompleted: mockRemove,
      reloadCompleted: mockReload,
      clearPersistenceError: jest.fn(),
    });
    const emptyTree = CompletedCountriesScreen(screenProps);
    const emptyProps = collectElements(
      emptyTree,
      (el) => el.type === AppEmptyState,
    )[0].props as unknown as AppEmptyStateProps;
    expect(emptyProps.title).toBe('No Completed Countries Yet');
    expect(emptyProps.actionLabel).toBe('Explore Countries');
    emptyProps.onAction?.();
    expect(mockNavigate).toHaveBeenCalledWith('HomeTab', { screen: 'Home' });

    // Populated state with 2 cached countries + 1 unresolved code ('CA') using by-code endpoint
    stateSlots = [];
    hookIndex = 0;
    mockedUseCompletedCountries.mockReturnValue({
      countryCodes: ['JP', 'LK', 'CA'],
      completedCount: 3,
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isCompleted: (code: string) => ['JP', 'LK', 'CA'].includes(code),
      isPending: () => false,
      markAsCompleted: jest.fn(),
      removeCompleted: mockRemove,
      reloadCompleted: mockReload,
      clearPersistenceError: jest.fn(),
    });

    const populatedTree = CompletedCountriesScreen(screenProps);
    const texts = getAllTextValues(populatedTree);
    expect(texts).toContain('Completed Countries');
    expect(texts).toContain('3 Countries Completed');
    expect(texts).toContain('3');

    const flatList = collectElements(
      populatedTree,
      (el) => el.type === FlatList,
    )[0];
    const items = flatList.props.data as CountrySummary[];
    expect(items.map((c) => c.cca2)).toEqual(['JP', 'LK']);

    const renderItem = flatList.props.renderItem as (info: {
      item: CountrySummary;
    }) => React.JSX.Element;
    const jpCard = renderItem({ item: countryFixtures[0] });
    expect(jpCard.type).toBe(CountryCard);
    (jpCard.props.onPress as (code: string) => void)('JP');
    expect(mockNavigate).toHaveBeenCalledWith('HomeTab', {
      screen: 'CountryDetails',
      params: { countryCode: 'JP' },
    });

    // Trigger Remove button -> opens ConfirmDialog with "Japan" -> Cancel leaves list intact -> Confirm removes
    const removeButton = jpCard.props.actionSlot as React.JSX.Element;
    expect(removeButton.type).toBe(RemoveCompletedButton);
    (
      removeButton.props.onPress as (target: {
        countryCode: string;
        countryName: string;
      }) => void
    )({ countryCode: 'JP', countryName: 'Japan' });

    hookIndex = 0;
    const confirmVisibleTree = CompletedCountriesScreen(screenProps);
    const dialog = collectElements(
      confirmVisibleTree,
      (el) => el.type === ConfirmDialog,
    )[0];
    expect(dialog.props.visible).toBe(true);
    expect(dialog.props.title).toBe('Remove Completed Country?');
    expect(String(dialog.props.message)).toContain('Japan');

    (dialog.props.onCancel as () => void)();
    expect(mockRemove).not.toHaveBeenCalled();

    // Re-trigger remove and confirm
    hookIndex = 0;
    (
      removeButton.props.onPress as (target: {
        countryCode: string;
        countryName: string;
      }) => void
    )({ countryCode: 'JP', countryName: 'Japan' });
    hookIndex = 0;
    const reconfirmTree = CompletedCountriesScreen(screenProps);
    const reconfirmDialog = collectElements(
      reconfirmTree,
      (el) => el.type === ConfirmDialog,
    )[0];
    await (reconfirmDialog.props.onConfirm as () => Promise<void>)();
    expect(mockRemove).toHaveBeenCalledWith('JP');

    // Verify by-code fallback card renders resolved country using useGetCountryByCodeQuery('CA')
    const footer = flatList.props.ListFooterComponent as React.JSX.Element;
    const fallbackComponents = collectElements(
      footer,
      (el) => el.type === CompletedCountryByCodeCard,
    );
    expect(fallbackComponents).toHaveLength(1);
    expect(fallbackComponents[0].props.countryCode).toBe('CA');

    mockedUseGetCountryByCodeQuery.mockReturnValueOnce({
      data: canadaDetailsFixture,
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useGetCountryByCodeQuery>);
    const resolvedByCodeCard = CompletedCountryByCodeCard({
      countryCode: 'CA',
      onSelectCountry: jest.fn(),
      onRequestRemove: jest.fn(),
    });
    expect(resolvedByCodeCard.type).toBe(CountryCard);
    expect((resolvedByCodeCard.props.country as CountrySummary).cca2).toBe('CA');
  });

  it('adds CompletedTab alongside HomeTab and FavouritesTab and styles ConfirmDialog for Light and Dark modes', () => {
    const navTree = BottomTabNavigator();
    const tabScreens = collectElements(
      navTree,
      (el) =>
        typeof el.props.name === 'string' &&
        ['HomeTab', 'FavouritesTab', 'CompletedTab'].includes(
          el.props.name,
        ),
    );
    expect(tabScreens.map((s) => s.props.name)).toEqual([
      'HomeTab',
      'FavouritesTab',
      'CompletedTab',
    ]);

    const completedTab = tabScreens[2];
    const completedOptions = completedTab.props.options as {
      title: string;
      headerTitle: string;
      tabBarIcon: (args: { color: string }) => React.JSX.Element;
    };
    expect(completedOptions.title).toBe('Completed');
    expect(completedOptions.headerTitle).toBe('Completed Countries');
    const iconEl = completedOptions.tabBarIcon({ color: '#2563EB' });
    expect(iconEl.props.name).toBe('check-circle');

    // ConfirmDialog uses active darkTheme colors in Dark Mode
    jest.spyOn(React, 'useContext').mockReturnValue(darkTheme);
    const darkDialog = ConfirmDialog({
      visible: true,
      title: 'Remove Completed Country?',
      message: 'Are you sure you want to remove Japan?',
      cancelLabel: 'Cancel',
      confirmLabel: 'Remove',
      destructive: true,
      onCancel: jest.fn(),
      onConfirm: jest.fn(),
    });
    const confirmBtn = collectElements(
      darkDialog,
      (el) => el.type === AppButton && el.props.title === 'Remove',
    )[0];
    expect(confirmBtn.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: darkColors.error }),
      ]),
    );
    const dismissPressable = collectElements(
      darkDialog,
      (el) => el.type === Pressable,
    )[0];
    expect(dismissPressable).toBeTruthy();
  });
});

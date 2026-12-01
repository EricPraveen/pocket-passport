import React from 'react';
import { FlatList, type RefreshControlProps } from 'react-native';

import {
  AppEmptyState,
  AppErrorState,
  AppInput,
  AppLoader,
  AppText,
  type AppEmptyStateProps,
  type AppErrorStateProps,
} from '@/components/ui';
import { useAuth, type UseAuthResult } from '@/features/auth/hooks/useAuth';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import {
  CountrySearchBar,
  type CountrySearchBarProps,
} from '@/features/countries/components/CountrySearchBar';
import {
  RegionFilterChips,
  type RegionFilterChipsProps,
} from '@/features/countries/components/RegionFilterChips';
import { HomeScreen } from '@/features/countries/screens/HomeScreen';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/features/countries/api/countriesApi', () => ({
  useGetAllCountriesQuery: jest.fn(),
}));

jest.mock('@/features/favourites/hooks/useFavourites', () => ({
  useFavourites: jest.fn(() => ({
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
    reloadFavourites: jest.fn(),
    clearPersistenceError: jest.fn(),
  })),
}));

const mockedUseAuth = jest.mocked(useAuth);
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
    cca2: 'BR',
    cca3: 'BRA',
    commonName: 'Brazil',
    officialName: 'Federative Republic of Brazil',
    capital: 'Brasília',
    region: 'Americas',
    population: 212559409,
    flagEmoji: '🇧🇷',
    flagPngUrl: 'https://flagcdn.com/w320/br.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Brazil',
  },
  {
    cca2: 'AQ',
    cca3: 'ATA',
    commonName: 'Antarctica',
    officialName: 'Antarctica',
    capital: null,
    region: 'Antarctic',
    population: 0,
    flagEmoji: '🇦🇶',
    flagPngUrl: null,
    flagSvgUrl: null,
    flagAlt: null,
  },
];

describe('HomeScreen', () => {
  let stateSlots: unknown[] = [];
  let effectSlots: { deps?: unknown[]; cleanup?: void | (() => void) }[] = [];
  let hookIndex = 0;
  let effectIndex = 0;

  const mockNavigate = jest.fn();
  const mockRefetch = jest.fn();
  const mockLogout = jest.fn();

  const mockNavigation = {
    navigate: mockNavigate,
  } as unknown as HomeStackScreenProps<'Home'>['navigation'];

  const mockRoute = {
    key: 'Home-test',
    name: 'Home',
    params: undefined,
  } as HomeStackScreenProps<'Home'>['route'];

  function setupAuth(overrides: Partial<UseAuthResult> = {}): void {
    mockedUseAuth.mockReturnValue({
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
        gender: 'female',
        image: 'https://dummyjson.com/icon/emilys/128',
      },
      status: 'authenticated',
      isAuthenticated: true,
      isInitializing: false,
      isLoggingIn: false,
      isRegistering: false,
      error: null,
      restorationErrorType: null,
      login: jest.fn(),
      register: jest.fn(),
      logout: mockLogout,
      restoreSession: jest.fn(),
      clearError: jest.fn(),
      ...overrides,
    });
  }

  function setupCountriesQuery(overrides: Record<string, unknown> = {}): void {
    mockedUseGetAllCountriesQuery.mockReturnValue({
      data: countryFixtures,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: undefined,
      refetch: mockRefetch,
      ...overrides,
    } as unknown as ReturnType<typeof useGetAllCountriesQuery>);
  }

  function renderHome(): React.JSX.Element {
    hookIndex = 0;
    effectIndex = 0;
    return HomeScreen({ navigation: mockNavigation, route: mockRoute });
  }

  function collectTextValues(tree: React.JSX.Element): string[] {
    return collectElements(tree, (el) => el.type === AppText).map((el) =>
      String(el.props.children),
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    stateSlots = [];
    effectSlots = [];
    hookIndex = 0;
    effectIndex = 0;
    mockRefetch.mockResolvedValue({ data: countryFixtures });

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

    setupAuth();
    setupCountriesQuery();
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
      toggleFavourite: jest.fn(),
      reloadFavourites: jest.fn(),
      clearPersistenceError: jest.fn(),
    });
  });

  afterEach(() => {
    for (const slot of effectSlots) {
      if (typeof slot.cleanup === 'function') {
        slot.cleanup();
      }
    }
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('renders Pocket Passport branding, header copy, search input, and alphabetically sorted countries in FlatList', () => {
    const tree = renderHome();
    const texts = collectTextValues(tree);

    expect(texts).toContain('Pocket Passport');
    expect(texts).toContain('Explore the World');
    expect(texts).toContain(
      'Discover countries and explore new destinations',
    );
    expect(texts).toContain('Discover Countries');
    expect(texts).toContain('3 countries');

    const lists = collectElements(tree, (el) => el.type === FlatList);
    expect(lists).toHaveLength(1);

    const listData = lists[0].props.data as CountrySummary[];
    expect(listData.map((country) => country.commonName)).toEqual([
      'Antarctica',
      'Brazil',
      'Sri Lanka',
    ]);

    const keyExtractor = lists[0].props.keyExtractor as (
      item: CountrySummary,
    ) => string;
    expect(keyExtractor(countryFixtures[0])).toBe('LKA');
  });

  it('renders AppLoader during initial loading instead of an empty list', () => {
    setupCountriesQuery({ data: undefined, isLoading: true, isFetching: true });

    const tree = renderHome();
    const loaders = collectElements(tree, (el) => el.type === AppLoader);

    expect(loaders).toHaveLength(1);
    expect(loaders[0].props.message).toBe('Loading countries...');
    expect(collectElements(tree, (el) => el.type === FlatList)).toHaveLength(0);
  });

  it('renders a user-friendly ErrorState without raw stack traces and triggers refetch on retry', () => {
    setupCountriesQuery({
      data: undefined,
      isLoading: false,
      isError: true,
      error: { status: 'FETCH_ERROR', error: 'TypeError: raw stack trace' },
    });

    const tree = renderHome();
    const errorStates = collectElements(
      tree,
      (el) => el.type === AppErrorState,
    );

    expect(errorStates).toHaveLength(1);
    const props = errorStates[0].props as unknown as AppErrorStateProps;
    expect(props.title).toBe('Unable to load countries');
    expect(props.message).toContain('check your connection');
    expect(props.message).not.toContain('stack');

    props.onRetry?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('renders an EmptyState when no countries are returned', () => {
    setupCountriesQuery({ data: [] });

    const tree = renderHome();
    const emptyStates = collectElements(
      tree,
      (el) => el.type === AppEmptyState,
    );

    expect(emptyStates).toHaveLength(1);
    const props = emptyStates[0].props as unknown as AppEmptyStateProps;
    expect(props.title).toBe('No countries found');
    props.onAction?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('debounces search input by 300ms, combines with region filter chips, and restores results on clear/reset', () => {
    let tree = renderHome();
    const searchBarProps = collectElements(
      tree,
      (el) => el.type === CountrySearchBar,
    )[0].props as unknown as CountrySearchBarProps;

    const renderedInput = CountrySearchBar(searchBarProps);
    expect(renderedInput.type).toBe(AppInput);
    expect(renderedInput.props.placeholder).toBe('Search countries...');
    expect(renderedInput.props.leadingIcon).toBe('search');

    // Typing does not filter immediately before the 300ms debounce delay
    searchBarProps.onChangeText('sri');
    tree = renderHome();
    let listData = collectElements(tree, (el) => el.type === FlatList)[0].props
      .data as CountrySummary[];
    expect(listData).toHaveLength(3);

    jest.advanceTimersByTime(300);
    tree = renderHome();

    listData = collectElements(tree, (el) => el.type === FlatList)[0].props
      .data as CountrySummary[];
    expect(listData.map((c) => c.cca2)).toEqual(['LK']);
    expect(collectTextValues(tree)).toContain('1 of 3');
    // No extra API call fired while searching
    expect(mockedUseGetAllCountriesQuery).toHaveBeenCalledTimes(3);

    // Selecting a region chip filters cleanly alongside active search query
    const regionChipsProps = collectElements(
      tree,
      (el) => el.type === RegionFilterChips,
    )[0].props as unknown as RegionFilterChipsProps;
    regionChipsProps.onSelectRegion('Americas');
    tree = renderHome();

    // Combining query 'sri' + region 'Americas' yields an empty state with Reset filters
    const combinedEmpty = collectElements(
      tree,
      (el) => el.type === AppEmptyState,
    )[0].props as unknown as AppEmptyStateProps;
    expect(combinedEmpty.title).toBe('No countries found');
    expect(combinedEmpty.actionLabel).toBe('Reset filters');

    combinedEmpty.onAction?.();
    jest.advanceTimersByTime(300);
    tree = renderHome();

    listData = collectElements(tree, (el) => el.type === FlatList)[0].props
      .data as CountrySummary[];
    expect(listData).toHaveLength(3);

    // Search returning no matches renders clearable empty state
    const updatedSearchBar = collectElements(
      tree,
      (el) => el.type === CountrySearchBar,
    )[0];
    (updatedSearchBar.props.onChangeText as (query: string) => void)(
      'Nonexistentland',
    );
    tree = renderHome();
    jest.advanceTimersByTime(300);
    tree = renderHome();

    const emptyState = collectElements(
      tree,
      (el) => el.type === AppEmptyState,
    )[0].props as unknown as AppEmptyStateProps;
    expect(emptyState.title).toBe('No countries found');
    expect(emptyState.actionLabel).toBe('Clear search');

    emptyState.onAction?.();
    tree = renderHome();

    listData = collectElements(tree, (el) => el.type === FlatList)[0].props
      .data as CountrySummary[];
    expect(listData).toHaveLength(3);
  });

  it('supports pull-to-refresh via RefreshControl and triggers refetch', async () => {
    const tree = renderHome();
    const list = collectElements(tree, (el) => el.type === FlatList)[0];
    const refreshControl = list.props
      .refreshControl as React.ReactElement<RefreshControlProps>;

    await refreshControl.props.onRefresh?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('navigates to CountryDetails with only the cca2 countryCode parameter when a card is pressed', () => {
    const tree = renderHome();
    const list = collectElements(tree, (el) => el.type === FlatList)[0];
    const renderItem = list.props.renderItem as (info: {
      item: CountrySummary;
      index: number;
    }) => React.JSX.Element;

    const cardElement = renderItem({ item: countryFixtures[0], index: 0 });
    expect(cardElement.type).toBe(CountryCard);
    expect(cardElement.props.country).toBe(countryFixtures[0]);

    (cardElement.props.onPress as (code: string) => void)(
      countryFixtures[0].cca2,
    );
    expect(mockNavigate).toHaveBeenCalledWith('CountryDetails', {
      countryCode: 'LK',
    });
  });

  it('keeps cached countries visible with an inline retry banner if background refresh errors', () => {
    setupCountriesQuery({
      data: countryFixtures,
      isError: true,
      error: { status: 'FETCH_ERROR', error: 'Offline' },
    });

    const tree = renderHome();
    const lists = collectElements(tree, (el) => el.type === FlatList);
    expect(lists).toHaveLength(1);

    const headerBanner = lists[0].props.ListHeaderComponent as React.JSX.Element;
    const errorStates = collectElements(
      headerBanner,
      (el) => el.type === AppErrorState,
    );
    expect(errorStates).toHaveLength(1);
    expect(errorStates[0].props.title).toBe('Refresh failed');
  });
});

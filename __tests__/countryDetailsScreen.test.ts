import React from 'react';
import { Image, Linking, type RefreshControlProps } from 'react-native';

import {
  AppButton,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
  type AppButtonProps,
  type AppErrorStateProps,
} from '@/components/ui';
import { useGetCountryByCodeQuery } from '@/features/countries/api/countriesApi';
import { DetailInfoRow } from '@/features/countries/components/DetailInfoRow';
import { CountryDetailsScreen } from '@/features/countries/screens/CountryDetailsScreen';
import { CompletedCountryAction } from '@/features/completed/components/CompletedCountryAction';
import type { CountryDetails } from '@/features/countries/types/country.types';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@/features/countries/api/countriesApi', () => ({
  useGetCountryByCodeQuery: jest.fn(),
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

const mockedUseGetCountryByCodeQuery = jest.mocked(useGetCountryByCodeQuery);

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

const fullCountryFixture: CountryDetails = {
  cca2: 'CH',
  cca3: 'CHE',
  commonName: 'Switzerland',
  officialName: 'Swiss Confederation',
  capital: 'Bern',
  capitals: ['Bern'],
  region: 'Europe',
  subregion: 'Western Europe',
  continents: ['Europe'],
  population: 8962258,
  areaKm2: 41284,
  flagEmoji: '🇨🇭',
  flagPngUrl: 'https://flagcdn.com/w320/ch.png',
  flagSvgUrl: 'https://flagcdn.com/ch.svg',
  flagAlt: 'The flag of Switzerland.',
  languages: ['French', 'German', 'Italian', 'Romansh'],
  currencies: [
    { code: 'CHF', name: 'Swiss franc', symbol: 'Fr.' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
  ],
  timezones: ['UTC+01:00', 'UTC+02:00'],
  borders: ['AUT', 'FRA', 'ITA', 'LIE', 'DEU'],
  callingCodes: ['+41'],
  tlds: ['.ch'],
  landlocked: true,
  independent: true,
  unMember: true,
  description: 'Landlocked Alpine country in Central and Western Europe.',
  coatOfArmsUrl: 'https://example.com/switzerland-coat.png',
  coordinates: {
    lat: 47.0,
    lng: 8.0,
  },
  maps: {
    googleMaps: 'https://goo.gl/maps/uVuZcXaxSx5jLyEC9',
    openStreetMaps: 'https://www.openstreetmap.org/relation/51701',
  },
};

describe('CountryDetailsScreen', () => {
  let stateSlots: unknown[] = [];
  let hookIndex = 0;

  const mockGoBack = jest.fn();
  const mockRefetch = jest.fn();

  const mockNavigation = {
    goBack: mockGoBack,
  } as unknown as HomeStackScreenProps<'CountryDetails'>['navigation'];

  function createRoute(
    countryCode: string,
  ): HomeStackScreenProps<'CountryDetails'>['route'] {
    return {
      key: 'CountryDetails-test',
      name: 'CountryDetails',
      params: { countryCode },
    } as HomeStackScreenProps<'CountryDetails'>['route'];
  }

  function setupDetailsQuery(overrides: Record<string, unknown> = {}): void {
    mockedUseGetCountryByCodeQuery.mockReturnValue({
      data: fullCountryFixture,
      isLoading: false,
      isFetching: false,
      isError: false,
      error: undefined,
      refetch: mockRefetch,
      ...overrides,
    } as unknown as ReturnType<typeof useGetCountryByCodeQuery>);
  }

  function renderDetails(countryCode = 'CH'): React.JSX.Element {
    hookIndex = 0;
    return CountryDetailsScreen({
      navigation: mockNavigation,
      route: createRoute(countryCode),
    });
  }

  function collectTextValues(tree: React.JSX.Element): string[] {
    return collectElements(tree, (el) => el.type === AppText).map((el) => {
      const children = el.props.children;
      return Array.isArray(children) ? children.join('') : String(children);
    });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    stateSlots = [];
    hookIndex = 0;
    mockRefetch.mockResolvedValue({ data: fullCountryFixture });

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

    jest.spyOn(React, 'useCallback').mockImplementation((fn) => fn);
    jest.spyOn(React, 'useContext').mockReturnValue(theme);

    setupDetailsQuery();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('passes route.params.countryCode to useGetCountryByCodeQuery and renders full sections', () => {
    const tree = renderDetails('CH');

    expect(mockedUseGetCountryByCodeQuery).toHaveBeenCalledWith('CH');

    const texts = collectTextValues(tree);
    expect(texts).toContain('Switzerland');
    expect(texts).toContain('Swiss Confederation');
    expect(texts).toContain('CH • CHE');
    expect(texts).toContain('Europe • Western Europe');
    expect(texts).toContain('French');
    expect(texts).toContain('German');
    expect(texts).toContain('Italian');
    expect(texts).toContain('Romansh');
    expect(texts).toContain('Swiss franc (CHF • Fr.)');
    expect(texts).toContain('Euro (EUR • €)');
    expect(texts).toContain('UTC+01:00');
    expect(texts).toContain('UTC+02:00');

    const infoRows = collectElements(
      tree,
      (el) => el.type === DetailInfoRow,
    ).map((el) => `${String(el.props.label)}: ${String(el.props.value)}`);

    expect(infoRows).toContain('Capital: Bern');
    expect(infoRows).toContain('Population: 8,962,258');
    expect(infoRows).toContain('Area: 41,284 km²');
    expect(infoRows).toContain('Region: Europe');
    expect(infoRows).toContain('Subregion: Western Europe');
    expect(infoRows).toContain('Continents: Europe');
    expect(infoRows).toContain('Coordinates: 47.00° N, 8.00° E');
    expect(infoRows).toContain('Landlocked: Yes');
    expect(infoRows).toContain('Borders: AUT, FRA, ITA, LIE, DEU');

    const images = collectElements(tree, (el) => el.type === Image);
    expect(images).toHaveLength(2);
    expect(images[0].props.source).toEqual({
      uri: 'https://flagcdn.com/w320/ch.png',
    });
    expect(images[0].props.accessibilityLabel).toBe('The flag of Switzerland.');
    expect(images[1].props.source).toEqual({
      uri: 'https://example.com/switzerland-coat.png',
    });
    expect(images[1].props.accessibilityLabel).toBe(
      'Coat of arms of Switzerland',
    );

    const favButtons = collectElements(
      tree,
      (el) => el.type === FavouriteButton,
    );
    expect(favButtons).toHaveLength(1);
    expect(favButtons[0].props.countryCode).toBe('CH');

    const completedActions = collectElements(
      tree,
      (el) => el.type === CompletedCountryAction,
    );
    expect(completedActions).toHaveLength(1);
    expect(completedActions[0].props.countryCode).toBe('CH');
    expect(completedActions[0].props.countryName).toBe('Switzerland');
    expect(favButtons[0].props.showLabel).toBe(true);
  });

  it('handles missing optional fields, missing flag, and missing coat of arms cleanly', () => {
    setupDetailsQuery({
      data: {
        cca2: 'AQ',
        cca3: 'ATA',
        commonName: 'Antarctica',
        officialName: 'Antarctica',
        capital: null,
        capitals: [],
        region: 'Antarctic',
        subregion: null,
        continents: [],
        population: 0,
        areaKm2: null,
        flagEmoji: null,
        flagPngUrl: null,
        flagSvgUrl: null,
        flagAlt: null,
        languages: [],
        currencies: [],
        timezones: [],
        borders: [],
        callingCodes: [],
        tlds: [],
        landlocked: null,
        independent: null,
        unMember: null,
        description: null,
        coatOfArmsUrl: null,
        coordinates: null,
        maps: {
          googleMaps: null,
          openStreetMaps: null,
        },
      } satisfies CountryDetails,
    });

    const tree = renderDetails('AQ');
    const texts = collectTextValues(tree);

    expect(texts).toContain('Antarctica');
    expect(texts).toContain('Language information unavailable');
    expect(texts).toContain('Currency information unavailable');
    expect(texts).toContain('Time zone information unavailable');
    expect(texts).toContain(
      'Official map links are unavailable for this country.',
    );
    expect(texts).toContain(
      'Coat of arms image is unavailable for this country.',
    );
    expect(texts.join(' ')).not.toContain('undefined');
    expect(texts.join(' ')).not.toContain('null');

    const images = collectElements(tree, (el) => el.type === Image);
    expect(images).toHaveLength(0);

    const icons = collectElements(tree, (el) => el.type === AppIcon).map(
      (el) => el.props.name,
    );
    expect(icons).toContain('flag');
    expect(icons).toContain('shield');
  });

  it('falls back cleanly when flag or coat-of-arms images fail to load', () => {
    let tree = renderDetails('CH');
    const initialImages = collectElements(tree, (el) => el.type === Image);
    expect(initialImages).toHaveLength(2);

    (initialImages[0].props.onError as () => void)();
    (initialImages[1].props.onError as () => void)();

    tree = renderDetails('CH');
    expect(collectElements(tree, (el) => el.type === Image)).toHaveLength(0);
    const texts = collectTextValues(tree);
    expect(texts).toContain('🇨🇭');
    expect(texts).toContain(
      'Coat of arms image is unavailable for this country.',
    );
  });

  it('renders AppLoader during initial fetching', () => {
    setupDetailsQuery({
      data: undefined,
      isLoading: true,
      isFetching: true,
    });

    const tree = renderDetails('LKA');
    const loaders = collectElements(tree, (el) => el.type === AppLoader);

    expect(loaders).toHaveLength(1);
    expect(loaders[0].props.message).toBe('Loading LKA details...');
  });

  it('distinguishes country-not-found responses and supports retry and navigating back', () => {
    setupDetailsQuery({
      data: undefined,
      isError: true,
      error: {
        status: 404,
        data: {
          errors: [{ message: 'Not found', code: 'countries.not_found' }],
        },
      },
    });

    const tree = renderDetails('ZZZ');
    const errorProps = collectElements(
      tree,
      (el) => el.type === AppErrorState,
    )[0].props as unknown as AppErrorStateProps;

    expect(errorProps.title).toBe('Country not found');
    expect(errorProps.message).toContain('ZZZ');

    errorProps.onRetry?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);

    const backButton = collectElements(
      tree,
      (el) => el.type === AppButton && el.props.title === 'Back to Home',
    )[0].props as unknown as AppButtonProps;
    backButton.onPress?.();
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('renders general network error without exposing stack traces and retries via refetch', () => {
    setupDetailsQuery({
      data: undefined,
      isError: true,
      error: {
        status: 'FETCH_ERROR',
        error: 'TypeError: Network error with stack trace',
      },
    });

    const tree = renderDetails('CA');
    const errorProps = collectElements(
      tree,
      (el) => el.type === AppErrorState,
    )[0].props as unknown as AppErrorStateProps;

    expect(errorProps.title).toBe('Unable to load country details');
    expect(errorProps.message).toContain('check your connection');
    expect(errorProps.message).not.toContain('stack');

    errorProps.onRetry?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('supports RefreshControl refresh, inline refresh failure banner, external map links, and back navigation', async () => {
    const canOpenSpy = jest
      .spyOn(Linking, 'canOpenURL')
      .mockResolvedValue(true);
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue();

    setupDetailsQuery({
      data: fullCountryFixture,
      isError: true,
      error: { status: 'FETCH_ERROR', error: 'Offline' },
    });

    const tree = renderDetails('CH');

    const errorBanners = collectElements(
      tree,
      (el) => el.type === AppErrorState,
    );
    expect(errorBanners).toHaveLength(1);
    expect(errorBanners[0].props.title).toBe('Refresh failed');

    const screen = collectElements(tree, (el) => el.type === AppScreen)[0];
    const refreshControl = screen.props
      .refreshControl as React.ReactElement<RefreshControlProps>;
    await refreshControl.props.onRefresh?.();
    expect(mockRefetch).toHaveBeenCalledTimes(1);

    const mapButton = collectElements(
      tree,
      (el) =>
        el.type === AppButton && el.props.title === 'Open in Google Maps',
    )[0].props as unknown as AppButtonProps;
    await mapButton.onPress?.();
    expect(canOpenSpy).toHaveBeenCalledWith(
      'https://goo.gl/maps/uVuZcXaxSx5jLyEC9',
    );
    expect(openUrlSpy).toHaveBeenCalledWith(
      'https://goo.gl/maps/uVuZcXaxSx5jLyEC9',
    );

    const backButton = collectElements(
      tree,
      (el) => el.type === AppButton && el.props.title === 'Back to Countries',
    )[0].props as unknown as AppButtonProps;
    backButton.onPress?.();
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });
});

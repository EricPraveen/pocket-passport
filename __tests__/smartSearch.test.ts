import React from 'react';
import { Pressable } from 'react-native';

import { AppText } from '@/components/ui';
import { RegionFilterChips } from '@/features/countries/components/RegionFilterChips';
import {
  SMART_SEARCH_DEBOUNCE_MS,
  useCountriesSearch,
} from '@/features/countries/hooks/useCountriesSearch';
import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  SMART_SEARCH_REGIONS,
  filterCountriesSmartSearch,
} from '@/features/countries/utils/countryListUtils';
import { useDebounce } from '@/hooks/useDebounce';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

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

const countriesFixture: CountrySummary[] = [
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
  {
    cca2: 'US',
    cca3: 'USA',
    commonName: 'United States',
    officialName: 'United States of America',
    capital: 'Washington, D.C.',
    region: 'Americas',
    population: 340110988,
    flagEmoji: '🇺🇸',
    flagPngUrl: 'https://flagcdn.com/w320/us.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of the United States',
  },
  {
    cca2: 'GB',
    cca3: 'GBR',
    commonName: 'United Kingdom',
    officialName: 'United Kingdom of Great Britain and Northern Ireland',
    capital: 'London',
    region: 'Europe',
    population: 69281437,
    flagEmoji: '🇬🇧',
    flagPngUrl: 'https://flagcdn.com/w320/gb.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of the United Kingdom',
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

describe('Smart Search & Region Filter Chips', () => {
  let stateSlots: unknown[] = [];
  let effectSlots: { deps?: unknown[]; cleanup?: void | (() => void) }[] = [];
  let hookIndex = 0;
  let effectIndex = 0;

  function renderHook<T>(callback: () => T): T {
    hookIndex = 0;
    effectIndex = 0;
    return callback();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    stateSlots = [];
    effectSlots = [];
    hookIndex = 0;
    effectIndex = 0;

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

  afterEach(() => {
    for (const slot of effectSlots) {
      if (typeof slot.cleanup === 'function') {
        slot.cleanup();
      }
    }
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('useDebounce delays updating the returned value until 300ms elapses without new changes', () => {
    let query = '';
    expect(renderHook(() => useDebounce(query, 300))).toBe('');

    query = 'Jap';
    expect(renderHook(() => useDebounce(query, 300))).toBe('');

    jest.advanceTimersByTime(200);
    query = 'Japan';
    expect(renderHook(() => useDebounce(query, 300))).toBe('');

    jest.advanceTimersByTime(299);
    expect(renderHook(() => useDebounce(query, 300))).toBe('');

    jest.advanceTimersByTime(1);
    expect(renderHook(() => useDebounce(query, 300))).toBe('Japan');
  });

  it('filterCountriesSmartSearch matches common name, official name, capital, and region safely without mutating source', () => {
    const snapshot = [...countriesFixture];

    expect(
      filterCountriesSmartSearch(countriesFixture, { query: '  tokyo ' }).map(
        (c) => c.cca2,
      ),
    ).toEqual(['JP']);
    expect(
      filterCountriesSmartSearch(countriesFixture, {
        query: 'NORTHERN IRELAND',
      }).map((c) => c.cca2),
    ).toEqual(['GB']);
    expect(
      filterCountriesSmartSearch(countriesFixture, {
        query: 'UNITED',
        region: 'Americas',
      }).map((c) => c.cca2),
    ).toEqual(['US']);
    expect(
      filterCountriesSmartSearch(countriesFixture, {
        query: 'Asia',
        region: 'All',
      }).map((c) => c.cca2),
    ).toEqual(['LK', 'JP']);
    expect(
      filterCountriesSmartSearch(countriesFixture, {
        query: 'Antarctica',
        region: 'All',
      }).map((c) => c.cca2),
    ).toEqual(['AQ']);

    expect(countriesFixture).toEqual(snapshot);
  });

  it('useCountriesSearch coordinates debounced search, region filtering, clearing search, and resetting All', () => {
    let hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries).toHaveLength(5);

    // Filter by region Asia
    hook.setSelectedRegion('Asia');
    hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries.map((c) => c.cca2)).toEqual(['JP', 'LK']);

    // Type 'Japan' with Asia selected: stays unfiltered until debounce completes
    hook.setSearchQuery('Japan');
    hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries.map((c) => c.cca2)).toEqual(['JP', 'LK']);

    jest.advanceTimersByTime(SMART_SEARCH_DEBOUNCE_MS);
    hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries.map((c) => c.cca2)).toEqual(['JP']);

    // Clearing search while region 'Asia' stays selected restores all Asian countries
    hook.clearSearch();
    hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries.map((c) => c.cca2)).toEqual(['JP', 'LK']);

    // Selecting 'All' restores all 5 countries including Antarctica
    hook.setSelectedRegion('All');
    hook = renderHook(() => useCountriesSearch(countriesFixture));
    expect(hook.filteredCountries).toHaveLength(5);
  });

  it('RegionFilterChips renders all expected region chips with accessible selection state', () => {
    const onSelectRegion = jest.fn();
    const tree = RegionFilterChips({
      selectedRegion: 'Europe',
      onSelectRegion,
    });

    const pressables = collectElements(tree, (el) => el.type === Pressable);
    expect(pressables).toHaveLength(SMART_SEARCH_REGIONS.length);

    const labels = collectElements(tree, (el) => el.type === AppText).map(
      (el) => String(el.props.children),
    );
    expect(labels).toEqual([
      'All',
      'Africa',
      'Americas',
      'Asia',
      'Europe',
      'Oceania',
    ]);

    const europeChip = pressables.find(
      (el) => el.props.accessibilityLabel === 'Filter by Europe',
    );
    expect(europeChip?.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });

    const asiaChip = pressables.find(
      (el) => el.props.accessibilityLabel === 'Filter by Asia',
    );
    (asiaChip?.props.onPress as () => void)();
    expect(onSelectRegion).toHaveBeenCalledWith('Asia');
  });
});

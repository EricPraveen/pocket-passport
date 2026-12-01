import React from 'react';

import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  type RegionFilterOption,
  filterCountriesSmartSearch,
  sortCountriesAlphabetically,
} from '@/features/countries/utils/countryListUtils';
import { DEFAULT_DEBOUNCE_DELAY_MS, useDebounce } from '@/hooks/useDebounce';

export const SMART_SEARCH_DEBOUNCE_MS = DEFAULT_DEBOUNCE_DELAY_MS;

export interface UseCountriesSearchResult {
  searchQuery: string;
  debouncedQuery: string;
  selectedRegion: RegionFilterOption;
  sortedCountries: CountrySummary[];
  filteredCountries: CountrySummary[];
  totalCount: number;
  hasActiveQuery: boolean;
  hasActiveFilters: boolean;
  setSearchQuery: (query: string) => void;
  setSelectedRegion: (region: RegionFilterOption) => void;
  clearSearch: () => void;
  resetFilters: () => void;
}

/**
 * Manages Smart Search input state, 300ms debounced local filtering, and
 * region chip selection against cached RTK Query country summaries without
 * firing redundant network requests per keystroke.
 */
export function useCountriesSearch(
  countries: readonly CountrySummary[] | undefined,
): UseCountriesSearchResult {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedRegion, setSelectedRegion] =
    React.useState<RegionFilterOption>('All');

  const rawDebouncedQuery = useDebounce(searchQuery, SMART_SEARCH_DEBOUNCE_MS);
  // Clearing the input restores unfiltered results immediately while active typing stays debounced.
  const debouncedQuery =
    searchQuery.trim().length === 0 ? '' : rawDebouncedQuery;

  const sortedCountries = React.useMemo(
    () => (countries ? sortCountriesAlphabetically(countries) : []),
    [countries],
  );

  const filteredCountries = React.useMemo(
    () =>
      filterCountriesSmartSearch(sortedCountries, {
        query: debouncedQuery,
        region: selectedRegion,
      }),
    [sortedCountries, debouncedQuery, selectedRegion],
  );

  const clearSearch = React.useCallback(() => {
    setSearchQuery('');
  }, []);

  const resetFilters = React.useCallback(() => {
    setSearchQuery('');
    setSelectedRegion('All');
  }, []);

  const hasActiveQuery = debouncedQuery.trim().length > 0;
  const hasActiveFilters = hasActiveQuery || selectedRegion !== 'All';

  return {
    searchQuery,
    debouncedQuery,
    selectedRegion,
    sortedCountries,
    filteredCountries,
    totalCount: sortedCountries.length,
    hasActiveQuery,
    hasActiveFilters,
    setSearchQuery,
    setSelectedRegion,
    clearSearch,
    resetFilters,
  };
}

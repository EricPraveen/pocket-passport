import type { CountrySummary } from '@/features/countries/types/country.types';

const populationFormatter = new Intl.NumberFormat('en-US');

/**
 * Ordered region filter chips displayed above the Home discovery list.
 */
export const SMART_SEARCH_REGIONS = [
  'All',
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
] as const;

export type RegionFilterOption = (typeof SMART_SEARCH_REGIONS)[number];

export interface SmartSearchFilterOptions {
  query: string;
  region?: RegionFilterOption;
}

/**
 * Returns a new array of countries sorted alphabetically by commonName
 * without mutating the source array. Uses base sensitivity so accented
 * names (e.g. Côte d'Ivoire, Åland Islands) sort naturally.
 */
export function sortCountriesAlphabetically(
  countries: readonly CountrySummary[],
): CountrySummary[] {
  return [...countries].sort((a, b) =>
    a.commonName.localeCompare(b.commonName, undefined, {
      sensitivity: 'base',
    }),
  );
}

function matchesSearchQuery(
  country: CountrySummary,
  normalizedQuery: string,
): boolean {
  const searchableFields = [
    country.commonName,
    country.officialName,
    country.capital,
    country.region,
  ];

  return searchableFields.some(
    (field) =>
      typeof field === 'string' &&
      field.toLowerCase().includes(normalizedQuery),
  );
}

/**
 * Filters country summaries cleanly by combining selected region chip and
 * debounced Smart Search text across common name, official name, capital, and region.
 * Handles missing optional fields safely without mutating the source array.
 */
export function filterCountriesSmartSearch(
  countries: readonly CountrySummary[],
  { query, region = 'All' }: SmartSearchFilterOptions,
): CountrySummary[] {
  if (!Array.isArray(countries) || countries.length === 0) {
    return [];
  }

  const normalizedQuery = query.trim().toLowerCase();
  const normalizedRegion = region.trim().toLowerCase();
  const shouldFilterRegion =
    normalizedRegion.length > 0 && normalizedRegion !== 'all';

  if (normalizedQuery.length === 0 && !shouldFilterRegion) {
    return [...countries];
  }

  return countries.filter((country) => {
    if (shouldFilterRegion) {
      const countryRegion =
        typeof country.region === 'string'
          ? country.region.trim().toLowerCase()
          : '';
      if (countryRegion !== normalizedRegion) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      return matchesSearchQuery(country, normalizedQuery);
    }

    return true;
  });
}

/**
 * Filters country summaries using a trimmed, case-insensitive comparison
 * across searchable fields. Returns all countries when query is blank.
 */
export function filterCountriesByName(
  countries: readonly CountrySummary[],
  query: string,
): CountrySummary[] {
  return filterCountriesSmartSearch(countries, { query, region: 'All' });
}

/**
 * Formats population numbers with locale grouping or returns a clear fallback
 * when population data is missing or zero.
 */
export function formatPopulation(
  population: number | null | undefined,
): string {
  if (
    typeof population !== 'number' ||
    !Number.isFinite(population) ||
    population <= 0
  ) {
    return 'Population unavailable';
  }

  return populationFormatter.format(Math.round(population));
}

/**
 * Returns a display-safe capital string with a clear fallback when absent.
 */
export function getCountryDisplayCapital(
  capital: string | null | undefined,
): string {
  if (typeof capital !== 'string') {
    return 'Capital unavailable';
  }

  const trimmed = capital.trim();
  return trimmed.length > 0 ? trimmed : 'Capital unavailable';
}

/**
 * Returns a display-safe region label when optional region data is absent.
 */
export function getCountryDisplayRegion(
  region: string | null | undefined,
): string {
  if (typeof region !== 'string') {
    return 'Region unavailable';
  }

  const trimmed = region.trim();
  if (trimmed.length === 0 || trimmed.toLowerCase() === 'unknown') {
    return 'Region unavailable';
  }

  return trimmed;
}

/**
 * Resolves a usable raster flag image URL for React Native <Image>.
 * SVG URLs are intentionally excluded because React Native Image does not render SVG natively.
 */
export function resolveCountryFlagImageUrl(
  flagPngUrl: string | null | undefined,
): string | null {
  if (typeof flagPngUrl !== 'string') {
    return null;
  }

  const trimmed = flagPngUrl.trim();
  if (
    trimmed.length === 0 ||
    (!trimmed.startsWith('https://') && !trimmed.startsWith('http://'))
  ) {
    return null;
  }

  return trimmed;
}

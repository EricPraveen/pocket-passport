import type { CountrySummary } from '@/features/countries/types/country.types';

const populationFormatter = new Intl.NumberFormat('en-US');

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

/**
 * Filters country summaries by common or official name using a trimmed,
 * case-insensitive comparison. Returns all countries when query is blank.
 */
export function filterCountriesByName(
  countries: readonly CountrySummary[],
  query: string,
): CountrySummary[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery.length === 0) {
    return [...countries];
  }

  return countries.filter((country) => {
    const commonMatch = country.commonName
      .toLowerCase()
      .includes(normalizedQuery);
    const officialMatch = country.officialName
      .toLowerCase()
      .includes(normalizedQuery);
    return commonMatch || officialMatch;
  });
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

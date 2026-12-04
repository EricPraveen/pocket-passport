import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  type ResolvedFavouritesData,
  normalizeFavouriteCode,
  normalizeFavouriteCodes,
  resolveFavouriteCountries,
} from '@/features/favourites/utils/favouritesUtils';

export type ResolvedCompletedCountriesData = ResolvedFavouritesData;

/**
 * Normalizes a country code (cca2/cca3) to trimmed uppercase.
 */
export function normalizeCompletedCode(rawCode: string): string {
  return normalizeFavouriteCode(rawCode);
}

/**
 * Filters and deduplicates raw persisted values into valid normalized country codes.
 */
export function normalizeCompletedCodes(values: readonly unknown[]): string[] {
  return normalizeFavouriteCodes(values);
}

/**
 * Matches saved completed country codes against cached/fetched CountrySummary items
 * without making duplicate individual requests per completed country.
 */
export function resolveCompletedCountries(
  countries: readonly CountrySummary[] | undefined,
  completedCodes: readonly string[],
): ResolvedCompletedCountriesData {
  return resolveFavouriteCountries(countries, completedCodes);
}

/**
 * Formats the live completed countries count label (handles singular, plural, and zero cleanly).
 */
export function formatCompletedCountLabel(count: number): string {
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  return `${safeCount} ${safeCount === 1 ? 'Country' : 'Countries'} Completed`;
}

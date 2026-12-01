import type { CountrySummary } from '@/features/countries/types/country.types';

/**
 * Normalizes a country code (cca2/cca3) to trimmed uppercase.
 */
export function normalizeFavouriteCode(rawCode: string): string {
  return rawCode.trim().toUpperCase();
}

/**
 * Filters and deduplicates raw persisted values into valid normalized country codes.
 */
export function normalizeFavouriteCodes(values: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of values) {
    if (typeof item !== 'string') {
      continue;
    }

    const code = normalizeFavouriteCode(item);
    if (!/^[A-Z]{2,3}$/.test(code) || seen.has(code)) {
      continue;
    }

    seen.add(code);
    normalized.push(code);
  }

  return normalized;
}

export interface ResolvedFavouritesData {
  matchedCountries: CountrySummary[];
  unresolvedCodes: string[];
}

/**
 * Matches saved favourite country codes against cached/fetched CountrySummary items
 * without making duplicate individual requests per favourite.
 */
export function resolveFavouriteCountries(
  countries: readonly CountrySummary[] | undefined,
  favouriteCodes: readonly string[],
): ResolvedFavouritesData {
  if (!Array.isArray(favouriteCodes) || favouriteCodes.length === 0) {
    return { matchedCountries: [], unresolvedCodes: [] };
  }

  const byCode = new Map<string, CountrySummary>();
  if (Array.isArray(countries)) {
    for (const country of countries) {
      const cca2 = normalizeFavouriteCode(country.cca2);
      const cca3 = normalizeFavouriteCode(country.cca3);
      if (cca2.length > 0) {
        byCode.set(cca2, country);
      }
      if (cca3.length > 0 && !byCode.has(cca3)) {
        byCode.set(cca3, country);
      }
    }
  }

  const matchedCountries: CountrySummary[] = [];
  const unresolvedCodes: string[] = [];
  const seenResolved = new Set<string>();

  for (const rawCode of favouriteCodes) {
    const code = normalizeFavouriteCode(rawCode);
    if (!code) {
      continue;
    }

    const matched = byCode.get(code);
    if (matched) {
      const dedupeKey =
        normalizeFavouriteCode(matched.cca2) ||
        normalizeFavouriteCode(matched.cca3) ||
        matched.commonName;
      if (!seenResolved.has(dedupeKey)) {
        seenResolved.add(dedupeKey);
        matchedCountries.push(matched);
      }
    } else if (!unresolvedCodes.includes(code)) {
      unresolvedCodes.push(code);
    }
  }

  return { matchedCountries, unresolvedCodes };
}

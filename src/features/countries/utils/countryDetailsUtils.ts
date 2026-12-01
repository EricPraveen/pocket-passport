import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import type { FeatherIconName } from '@/components/ui';
import type {
  CountryDetails,
  RestCountriesV5ErrorResponse,
} from '@/features/countries/types/country.types';
import {
  getCountryDisplayCapital,
  resolveCountryFlagImageUrl,
} from '@/features/countries/utils/countryListUtils';
import { extractRestCountriesErrorMessage } from '@/features/countries/utils/countryMappers';

const areaFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

export interface CountryDetailsErrorSummary {
  isNotFound: boolean;
  title: string;
  message: string;
  icon: FeatherIconName;
}

/**
 * Formats country area in square kilometers with locale grouping separators.
 */
export function formatArea(areaKm2: number | null | undefined): string {
  if (typeof areaKm2 !== 'number' || !Number.isFinite(areaKm2) || areaKm2 < 0) {
    return 'Area unavailable';
  }

  return `${areaFormatter.format(areaKm2)} km²`;
}

/**
 * Formats a country's capitals list cleanly or falls back when unavailable.
 */
export function getCapitalsDisplay(
  capitals: readonly string[] | null | undefined,
  primaryCapital?: string | null,
): string {
  if (Array.isArray(capitals)) {
    const clean = capitals
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
    if (clean.length > 0) {
      return clean.join(', ');
    }
  }

  return getCountryDisplayCapital(primaryCapital);
}

/**
 * Formats subregion text with a clear fallback when absent.
 */
export function getSubregionDisplay(
  subregion: string | null | undefined,
): string {
  if (typeof subregion !== 'string') {
    return 'Subregion unavailable';
  }

  const trimmed = subregion.trim();
  return trimmed.length > 0 ? trimmed : 'Subregion unavailable';
}

/**
 * Formats continent names as a comma-separated list or returns a fallback label.
 */
export function getContinentsDisplay(
  continents: readonly string[] | null | undefined,
): string {
  if (Array.isArray(continents)) {
    const clean = continents
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    if (clean.length > 0) {
      return clean.join(', ');
    }
  }

  return 'Continents unavailable';
}

/**
 * Formats a normalized currency record into a clean readable string.
 */
export function formatCurrencyDisplay(
  currency: CountryDetails['currencies'][number],
): string {
  const symbolPart = currency.symbol?.trim();
  if (symbolPart && symbolPart.length > 0) {
    return `${currency.name} (${currency.code} • ${symbolPart})`;
  }

  return `${currency.name} (${currency.code})`;
}

/**
 * Formats geographic latitude/longitude coordinates when present.
 */
export function formatCoordinatesDisplay(
  coordinates: CountryDetails['coordinates'] | null | undefined,
): string | null {
  if (
    !coordinates ||
    !Number.isFinite(coordinates.lat) ||
    !Number.isFinite(coordinates.lng)
  ) {
    return null;
  }

  const latDir = coordinates.lat >= 0 ? 'N' : 'S';
  const lngDir = coordinates.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(coordinates.lat).toFixed(2)}° ${latDir}, ${Math.abs(
    coordinates.lng,
  ).toFixed(2)}° ${lngDir}`;
}

/**
 * Validates HTTP(S) image URLs for coat-of-arms rendering.
 */
export function resolveCoatOfArmsImageUrl(
  coatOfArmsUrl: string | null | undefined,
): string | null {
  return resolveCountryFlagImageUrl(coatOfArmsUrl);
}

/**
 * Validates HTTP(S) map links returned by REST Countries before opening externally.
 */
export function resolveSafeMapUrl(url: string | null | undefined): string | null {
  return resolveCountryFlagImageUrl(url);
}

/**
 * Differentiates country-not-found errors from API key misconfiguration and
 * transient network/server errors without leaking raw stack traces.
 */
export function classifyCountryDetailsError(
  error: unknown,
  countryCode: string,
): CountryDetailsErrorSummary {
  const trimmedCode = countryCode.trim().toUpperCase();
  const rtkError =
    error && typeof error === 'object'
      ? (error as FetchBaseQueryError)
      : undefined;

  if (rtkError && typeof rtkError.status === 'number' && rtkError.status === 404) {
    return {
      isNotFound: true,
      title: 'Country not found',
      message: trimmedCode
        ? `No country record matched "${trimmedCode}". Check the country code or return to Home.`
        : 'No country record matched that identifier.',
      icon: 'compass',
    };
  }

  if (rtkError && typeof rtkError.status === 'number') {
    const payload = rtkError.data as RestCountriesV5ErrorResponse | undefined;
    const errorCode = payload?.errors?.[0]?.code;
    if (errorCode === 'countries.not_found') {
      return {
        isNotFound: true,
        title: 'Country not found',
        message: trimmedCode
          ? `No country record matched "${trimmedCode}".`
          : 'Country record not found.',
        icon: 'compass',
      };
    }
  }

  const extracted = extractRestCountriesErrorMessage(error);
  if (extracted.includes('EXPO_PUBLIC_REST_COUNTRIES_API_KEY')) {
    return {
      isNotFound: false,
      title: 'Service configuration incomplete',
      message:
        'Country service API key is not configured. Set EXPO_PUBLIC_REST_COUNTRIES_API_KEY in .env and try again.',
      icon: 'alert-triangle',
    };
  }

  if (trimmedCode.length === 0) {
    return {
      isNotFound: true,
      title: 'Invalid country code',
      message: 'No country code was provided to load details.',
      icon: 'alert-circle',
    };
  }

  return {
    isNotFound: false,
    title: 'Unable to load country details',
    message:
      'Unable to load details for this country. Please check your connection and try again.',
    icon: 'wifi-off',
  };
}

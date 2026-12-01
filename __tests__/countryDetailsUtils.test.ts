import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import {
  classifyCountryDetailsError,
  formatArea,
  formatCoordinatesDisplay,
  formatCurrencyDisplay,
  getCapitalsDisplay,
  getContinentsDisplay,
  getSubregionDisplay,
  resolveCoatOfArmsImageUrl,
  resolveSafeMapUrl,
} from '@/features/countries/utils/countryDetailsUtils';

describe('countryDetailsUtils', () => {
  it('formats country area with locale grouping and handles unavailable values', () => {
    expect(formatArea(65610)).toBe('65,610 km²');
    expect(formatArea(0.49)).toBe('0.49 km²');
    expect(formatArea(null)).toBe('Area unavailable');
    expect(formatArea(undefined)).toBe('Area unavailable');
    expect(formatArea(-5)).toBe('Area unavailable');
    expect(formatArea(Number.NaN)).toBe('Area unavailable');
  });

  it('formats multiple capitals, subregions, and continents cleanly', () => {
    expect(
      getCapitalsDisplay(['Sri Jayawardenepura Kotte', 'Colombo'], 'Colombo'),
    ).toBe('Sri Jayawardenepura Kotte, Colombo');
    expect(getCapitalsDisplay([], 'Tokyo')).toBe('Tokyo');
    expect(getCapitalsDisplay([], null)).toBe('Capital unavailable');

    expect(getSubregionDisplay('Southern Asia')).toBe('Southern Asia');
    expect(getSubregionDisplay(null)).toBe('Subregion unavailable');

    expect(getContinentsDisplay(['North America', 'Central America'])).toBe(
      'North America, Central America',
    );
    expect(getContinentsDisplay([])).toBe('Continents unavailable');
  });

  it('formats currencies and coordinates accurately', () => {
    expect(
      formatCurrencyDisplay({
        code: 'LKR',
        name: 'Sri Lankan rupee',
        symbol: 'Rs',
      }),
    ).toBe('Sri Lankan rupee (LKR • Rs)');

    expect(
      formatCurrencyDisplay({
        code: 'CHF',
        name: 'Swiss franc',
        symbol: null,
      }),
    ).toBe('Swiss franc (CHF)');

    expect(formatCoordinatesDisplay({ lat: 60, lng: -95 })).toBe(
      '60.00° N, 95.00° W',
    );
    expect(formatCoordinatesDisplay(null)).toBeNull();
  });

  it('validates HTTP/HTTPS image and map URLs safely', () => {
    expect(
      resolveCoatOfArmsImageUrl('https://example.com/coat.png'),
    ).toBe('https://example.com/coat.png');
    expect(resolveCoatOfArmsImageUrl('javascript:alert(1)')).toBeNull();
    expect(
      resolveSafeMapUrl('https://www.openstreetmap.org/relation/1428125'),
    ).toBe('https://www.openstreetmap.org/relation/1428125');
    expect(resolveSafeMapUrl(null)).toBeNull();
  });

  it('distinguishes country-not-found from network and config errors', () => {
    const notFoundError: FetchBaseQueryError = {
      status: 404,
      data: {
        errors: [{ message: 'Not found', code: 'countries.not_found' }],
      },
    };
    const networkError: FetchBaseQueryError = {
      status: 'FETCH_ERROR',
      error: 'TypeError: raw stack trace details',
    };
    const configError: FetchBaseQueryError = {
      status: 'CUSTOM_ERROR',
      error:
        'REST Countries API key is not configured. Set EXPO_PUBLIC_REST_COUNTRIES_API_KEY in .env.',
    };

    const notFoundSummary = classifyCountryDetailsError(notFoundError, 'zzz');
    expect(notFoundSummary.isNotFound).toBe(true);
    expect(notFoundSummary.title).toBe('Country not found');
    expect(notFoundSummary.message).toContain('ZZZ');

    const networkSummary = classifyCountryDetailsError(networkError, 'CA');
    expect(networkSummary.isNotFound).toBe(false);
    expect(networkSummary.title).toBe('Unable to load country details');
    expect(networkSummary.message).not.toContain('stack');

    const configSummary = classifyCountryDetailsError(configError, 'CA');
    expect(configSummary.isNotFound).toBe(false);
    expect(configSummary.message).toContain(
      'EXPO_PUBLIC_REST_COUNTRIES_API_KEY',
    );
  });
});

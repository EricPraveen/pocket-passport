import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import type {
  CountryDetails,
  CountrySummary,
  RestCountriesV5ErrorResponse,
  RestCountriesV5Response,
  RestCountryCapital,
  RestCountryCurrency,
  RestCountryLanguage,
  RestCountryV5,
} from '@/features/countries/types/country.types';

function normalizeOptionalText(value?: string | null): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeStringList(values?: string[] | null): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .map((entry) => normalizeOptionalText(entry))
    .filter((entry): entry is string => entry !== null);
}

function extractCapitalNames(capitals?: RestCountryCapital[]): string[] {
  if (!Array.isArray(capitals)) {
    return [];
  }

  const ordered = [...capitals].sort((a, b) => {
    const aPrimary = a.attributes?.primary ? 1 : 0;
    const bPrimary = b.attributes?.primary ? 1 : 0;
    return bPrimary - aPrimary;
  });

  return ordered
    .map((capital) => normalizeOptionalText(capital?.name))
    .filter((name): name is string => name !== null);
}

function mapCurrencies(
  currencies?: RestCountryCurrency[],
): CountryDetails['currencies'] {
  if (!Array.isArray(currencies)) {
    return [];
  }

  const mapped: CountryDetails['currencies'] = [];
  for (const currency of currencies) {
    const code = normalizeOptionalText(currency?.code);
    const name = normalizeOptionalText(currency?.name);
    if (!code || !name) {
      continue;
    }

    mapped.push({
      code: code.toUpperCase(),
      name,
      symbol: normalizeOptionalText(currency.symbol),
    });
  }

  return mapped;
}

function mapLanguages(languages?: RestCountryLanguage[]): string[] {
  if (!Array.isArray(languages)) {
    return [];
  }

  return languages
    .map((language) => normalizeOptionalText(language?.name))
    .filter((name): name is string => name !== null);
}

/**
 * Maps a raw REST Countries v5 payload into a lightweight CountrySummary model.
 * Safely guards against missing optional fields such as capitals, population, or flag variants.
 */
export function mapRestCountryToSummary(
  country: RestCountryV5,
): CountrySummary {
  const capitals = extractCapitalNames(country.capitals);
  const commonName =
    normalizeOptionalText(country.names?.common) ?? 'Unknown Country';
  const officialName =
    normalizeOptionalText(country.names?.official) ?? commonName;

  const population =
    typeof country.population === 'number' &&
    Number.isFinite(country.population) &&
    country.population >= 0
      ? country.population
      : 0;

  return {
    cca2: (normalizeOptionalText(country.codes?.alpha_2) ?? '').toUpperCase(),
    cca3: (normalizeOptionalText(country.codes?.alpha_3) ?? '').toUpperCase(),
    commonName,
    officialName,
    capital: capitals[0] ?? null,
    region: normalizeOptionalText(country.region) ?? 'Unknown',
    population,
    flagEmoji: normalizeOptionalText(country.flag?.emoji),
    flagPngUrl: normalizeOptionalText(country.flag?.url_png),
    flagSvgUrl: normalizeOptionalText(country.flag?.url_svg),
    flagAlt: normalizeOptionalText(country.flag?.description),
  };
}

function extractCoatOfArmsUrl(country: RestCountryV5): string | null {
  const directCandidate =
    normalizeOptionalText(country.coat_of_arms?.url_png) ??
    normalizeOptionalText(country.coat_of_arms?.png) ??
    normalizeOptionalText(country.coatOfArms?.url_png) ??
    normalizeOptionalText(country.coatOfArms?.png);

  if (directCandidate) {
    return directCandidate;
  }

  if (Array.isArray(country.assets)) {
    const assetMatch = country.assets.find((asset) => {
      const descriptor = `${asset.type ?? ''} ${asset.name ?? ''}`.toLowerCase();
      return descriptor.includes('coat') || descriptor.includes('emblem');
    });

    if (assetMatch) {
      return (
        normalizeOptionalText(assetMatch.url_png) ??
        normalizeOptionalText(assetMatch.url)
      );
    }
  }

  return null;
}

function extractCoordinates(
  country: RestCountryV5,
): CountryDetails['coordinates'] {
  const lat = country.coordinates?.lat;
  const lng = country.coordinates?.lng;
  if (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lng === 'number' &&
    Number.isFinite(lng)
  ) {
    return { lat, lng };
  }

  return null;
}

/**
 * Maps a raw REST Countries v5 payload into a normalized CountryDetails model
 * suitable for the Country Details screen.
 */
export function mapRestCountryToDetails(
  country: RestCountryV5,
): CountryDetails {
  const summary = mapRestCountryToSummary(country);
  const capitals = extractCapitalNames(country.capitals);
  const areaKm2 =
    typeof country.area?.kilometers === 'number' &&
    Number.isFinite(country.area.kilometers) &&
    country.area.kilometers >= 0
      ? country.area.kilometers
      : null;

  return {
    ...summary,
    capitals,
    subregion: normalizeOptionalText(country.subregion),
    continents: normalizeStringList(country.continents),
    areaKm2,
    languages: mapLanguages(country.languages),
    currencies: mapCurrencies(country.currencies),
    timezones: normalizeStringList(country.timezones),
    borders: normalizeStringList(country.borders).map((code) =>
      code.toUpperCase(),
    ),
    callingCodes: normalizeStringList(country.calling_codes),
    tlds: normalizeStringList(country.tlds),
    landlocked:
      typeof country.landlocked === 'boolean' ? country.landlocked : null,
    independent:
      typeof country.classification?.independent === 'boolean'
        ? country.classification.independent
        : null,
    unMember:
      typeof country.classification?.un_member === 'boolean'
        ? country.classification.un_member
        : null,
    description:
      normalizeOptionalText(country.descriptions?.long) ??
      normalizeOptionalText(country.descriptions?.short),
    coatOfArmsUrl: extractCoatOfArmsUrl(country),
    coordinates: extractCoordinates(country),
    maps: {
      googleMaps: normalizeOptionalText(country.links?.google_maps),
      openStreetMaps: normalizeOptionalText(country.links?.open_street_maps),
    },
  };
}

/**
 * Extracts and normalizes country summary items from a REST Countries v5 envelope.
 */
export function mapRestCountriesResponseToSummaries(
  payload: RestCountriesV5Response | null | undefined,
): CountrySummary[] {
  const objects = payload?.data?.objects;
  if (!Array.isArray(objects)) {
    return [];
  }

  return objects.map(mapRestCountryToSummary);
}

/**
 * Extracts a safe, user-facing error message from an RTK Query REST Countries error.
 */
export function extractRestCountriesErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Unable to load country data right now. Please try again.';
  }

  const rtkError = error as FetchBaseQueryError;

  if (rtkError.status === 'CUSTOM_ERROR' && 'error' in rtkError) {
    return rtkError.error;
  }

  if (rtkError.status === 'FETCH_ERROR') {
    return 'Network request failed. Check your internet connection and try again.';
  }

  if (rtkError.status === 'PARSING_ERROR') {
    return 'Received an unexpected response from the country service.';
  }

  if (typeof rtkError.status === 'number') {
    const payload = rtkError.data as RestCountriesV5ErrorResponse | undefined;
    const apiMessage = normalizeOptionalText(payload?.errors?.[0]?.message);
    if (apiMessage) {
      return apiMessage;
    }

    if (rtkError.status === 401 || rtkError.status === 403) {
      return 'Country API authentication failed. Check your REST Countries API key.';
    }

    if (rtkError.status === 404) {
      return 'No matching country was found.';
    }

    if (rtkError.status === 429) {
      return 'Country API rate limit reached. Please wait a moment and try again.';
    }
  }

  return 'Unable to load country data right now. Please try again.';
}

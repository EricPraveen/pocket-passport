import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import type {
  RestCountriesV5Response,
  RestCountryV5,
} from '@/features/countries/types/country.types';
import {
  extractRestCountriesErrorMessage,
  mapRestCountriesResponseToSummaries,
  mapRestCountryToDetails,
  mapRestCountryToSummary,
} from '@/features/countries/utils/countryMappers';

const sriLankaPayload: RestCountryV5 = {
  names: {
    common: 'Sri Lanka',
    official: 'Democratic Socialist Republic of Sri Lanka',
  },
  codes: {
    alpha_2: 'lk',
    alpha_3: 'lka',
    ccn3: '144',
  },
  capitals: [
    { name: 'Colombo', attributes: { executive: true, judicial: true } },
    {
      name: 'Sri Jayawardenepura Kotte',
      attributes: { legislative: true, primary: true },
    },
  ],
  region: 'Asia',
  subregion: 'Southern Asia',
  continents: ['Asia'],
  population: 21919000,
  area: {
    kilometers: 65610,
    miles: 25332,
  },
  timezones: ['UTC+05:30'],
  borders: [],
  flag: {
    emoji: '🇱🇰',
    description:
      'The flag of Sri Lanka features two large adjacent triangles and a golden lion.',
    url_png: 'https://flagcdn.com/w320/lk.png',
    url_svg: 'https://flagcdn.com/lk.svg',
  },
  currencies: [{ code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' }],
  languages: [
    { name: 'Sinhala', iso639_1: 'si' },
    { name: 'Tamil', iso639_1: 'ta' },
  ],
  calling_codes: ['+94'],
  tlds: ['.lk'],
  landlocked: false,
  classification: {
    independent: true,
    un_member: true,
  },
  descriptions: {
    short: 'Island country in South Asia.',
    long: 'Island nation in the Indian Ocean.',
  },
  links: {
    google_maps: 'https://goo.gl/maps/VkPHoeFSfgzRQf187',
    open_street_maps: 'https://www.openstreetmap.org/relation/536807',
  },
};

describe('countryMappers', () => {
  it('maps a full REST Countries v5 payload into CountrySummary with primary capital priority', () => {
    const summary = mapRestCountryToSummary(sriLankaPayload);

    expect(summary).toEqual({
      cca2: 'LK',
      cca3: 'LKA',
      commonName: 'Sri Lanka',
      officialName: 'Democratic Socialist Republic of Sri Lanka',
      capital: 'Sri Jayawardenepura Kotte',
      region: 'Asia',
      population: 21919000,
      flagEmoji: '🇱🇰',
      flagPngUrl: 'https://flagcdn.com/w320/lk.png',
      flagSvgUrl: 'https://flagcdn.com/lk.svg',
      flagAlt:
        'The flag of Sri Lanka features two large adjacent triangles and a golden lion.',
    });
  });

  it('guards against missing optional fields without throwing', () => {
    const antarcticaMinimal: RestCountryV5 = {
      names: {
        common: 'Antarctica',
        official: 'Antarctica',
      },
      codes: {
        alpha_2: 'AQ',
        alpha_3: 'ATA',
      },
      region: 'Antarctic',
    };

    const summary = mapRestCountryToSummary(antarcticaMinimal);
    const details = mapRestCountryToDetails(antarcticaMinimal);

    expect(summary).toEqual({
      cca2: 'AQ',
      cca3: 'ATA',
      commonName: 'Antarctica',
      officialName: 'Antarctica',
      capital: null,
      region: 'Antarctic',
      population: 0,
      flagEmoji: null,
      flagPngUrl: null,
      flagSvgUrl: null,
      flagAlt: null,
    });

    expect(details).toEqual({
      ...summary,
      capitals: [],
      subregion: null,
      continents: [],
      areaKm2: null,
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
    });
  });

  it('maps full CountryDetails fields cleanly', () => {
    const details = mapRestCountryToDetails(sriLankaPayload);

    expect(details.capitals).toEqual(['Sri Jayawardenepura Kotte', 'Colombo']);
    expect(details.subregion).toBe('Southern Asia');
    expect(details.continents).toEqual(['Asia']);
    expect(details.areaKm2).toBe(65610);
    expect(details.languages).toEqual(['Sinhala', 'Tamil']);
    expect(details.currencies).toEqual([
      { code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' },
    ]);
    expect(details.timezones).toEqual(['UTC+05:30']);
    expect(details.callingCodes).toEqual(['+94']);
    expect(details.tlds).toEqual(['.lk']);
    expect(details.landlocked).toBe(false);
    expect(details.independent).toBe(true);
    expect(details.unMember).toBe(true);
    expect(details.description).toBe('Island nation in the Indian Ocean.');
    expect(details.maps).toEqual({
      googleMaps: 'https://goo.gl/maps/VkPHoeFSfgzRQf187',
      openStreetMaps: 'https://www.openstreetmap.org/relation/536807',
    });
  });

  it('extracts optional coat of arms and coordinates safely when present', () => {
    const withCoatAndCoords = mapRestCountryToDetails({
      ...sriLankaPayload,
      coat_of_arms: {
        url_png: 'https://example.com/emblem.png',
      },
      coordinates: {
        lat: 7.8731,
        lng: 80.7718,
      },
    });

    expect(withCoatAndCoords.coatOfArmsUrl).toBe(
      'https://example.com/emblem.png',
    );
    expect(withCoatAndCoords.coordinates).toEqual({
      lat: 7.8731,
      lng: 80.7718,
    });
  });

  it('extracts summaries safely from list responses including empty or null envelopes', () => {
    const response: RestCountriesV5Response = {
      data: {
        objects: [sriLankaPayload],
      },
    };

    expect(mapRestCountriesResponseToSummaries(response)).toHaveLength(1);
    expect(mapRestCountriesResponseToSummaries(null)).toEqual([]);
  });

  it('extracts readable error messages for API, network, and custom errors', () => {
    const apiError: FetchBaseQueryError = {
      status: 404,
      data: {
        success: false,
        data: null,
        errors: [{ message: 'Resource not found', code: 'countries.not_found' }],
      },
    };
    const networkError: FetchBaseQueryError = {
      status: 'FETCH_ERROR',
      error: 'TypeError: Network request failed',
    };
    const customError: FetchBaseQueryError = {
      status: 'CUSTOM_ERROR',
      error: 'Country code is required.',
    };

    expect(extractRestCountriesErrorMessage(apiError)).toBe(
      'Resource not found',
    );
    expect(extractRestCountriesErrorMessage(networkError)).toContain(
      'Network request failed',
    );
    expect(extractRestCountriesErrorMessage(customError)).toBe(
      'Country code is required.',
    );
  });
});

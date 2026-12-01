/**
 * Supported REST Countries regions used for discovery filtering.
 */
export const COUNTRY_REGIONS = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
  'Antarctic',
] as const;

export type CountryRegion = (typeof COUNTRY_REGIONS)[number];

/**
 * Raw REST Countries v5 names object.
 */
export interface RestCountryNameVariant {
  common: string;
  official: string;
}

export interface RestCountryNames {
  common: string;
  official: string;
  alternates?: string[];
  native?: Record<string, RestCountryNameVariant>;
  translations?: Record<string, RestCountryNameVariant>;
}

/**
 * Raw REST Countries v5 code identifiers.
 */
export interface RestCountryCodes {
  alpha_2: string;
  alpha_3: string;
  ccn3?: string;
  cioc?: string;
  fifa?: string;
  fips?: string;
  gec?: string;
}

/**
 * Raw REST Countries v5 capital entry.
 */
export interface RestCountryCapital {
  name: string;
  coordinates?: {
    lat?: number;
    lng?: number;
  };
  attributes?: {
    administrative?: boolean;
    constitutional?: boolean;
    executive?: boolean;
    judicial?: boolean;
    legislative?: boolean;
    primary?: boolean;
  };
}

/**
 * Raw REST Countries v5 flag metadata.
 */
export interface RestCountryFlag {
  emoji?: string;
  description?: string;
  html_entity?: string;
  unicode?: string;
  url_png?: string;
  url_svg?: string;
}

/**
 * Raw REST Countries v5 currency entry.
 */
export interface RestCountryCurrency {
  code: string;
  name: string;
  symbol?: string;
}

/**
 * Raw REST Countries v5 language entry.
 */
export interface RestCountryLanguage {
  name: string;
  native_name?: string;
  bcp47?: string;
  iso639_1?: string;
  iso639_2b?: string;
  iso639_2t?: string;
  iso639_3?: string;
}

/**
 * Raw REST Countries v5 map and reference links.
 */
export interface RestCountryLinks {
  google_maps?: string;
  open_street_maps?: string;
  official?: string;
  wikipedia?: string;
}

/**
 * Raw REST Countries v5 area measurements.
 */
export interface RestCountryArea {
  kilometers?: number;
  miles?: number;
}

/**
 * Raw REST Countries v5 descriptive summaries.
 */
export interface RestCountryDescriptions {
  short?: string;
  long?: string;
}

/**
 * Raw REST Countries v5 classification metadata.
 */
export interface RestCountryClassification {
  independent?: boolean;
  un_member?: boolean;
  sovereign?: boolean;
}

/**
 * Raw REST Countries v5 coordinates object.
 */
export interface RestCountryCoordinates {
  lat?: number;
  lng?: number;
}

/**
 * Optional coat-of-arms image URLs when returned by a country payload.
 */
export interface RestCountryCoatOfArms {
  url_png?: string;
  url_svg?: string;
  png?: string;
  svg?: string;
}

/**
 * Optional REST Countries v5 asset entry.
 */
export interface RestCountryAsset {
  type?: string;
  name?: string;
  url?: string;
  url_png?: string;
  url_svg?: string;
}

/**
 * Raw REST Countries v5 country payload.
 * Optional fields mirror real-world territory/microstate omissions in the API.
 */
export interface RestCountryV5 {
  names: RestCountryNames;
  codes: RestCountryCodes;
  capitals?: RestCountryCapital[];
  region?: string;
  subregion?: string;
  continents?: string[];
  population?: number;
  area?: RestCountryArea;
  coordinates?: RestCountryCoordinates;
  timezones?: string[];
  borders?: string[];
  flag?: RestCountryFlag;
  coat_of_arms?: RestCountryCoatOfArms;
  coatOfArms?: RestCountryCoatOfArms;
  assets?: RestCountryAsset[];
  currencies?: RestCountryCurrency[];
  languages?: RestCountryLanguage[];
  links?: RestCountryLinks;
  descriptions?: RestCountryDescriptions;
  tlds?: string[];
  calling_codes?: string[];
  landlocked?: boolean;
  classification?: RestCountryClassification;
}

/**
 * REST Countries v5 list/search pagination metadata.
 */
export interface RestCountriesV5Meta {
  total?: number;
  count?: number;
  limit?: number;
  offset?: number;
  more?: boolean;
  request_id?: string;
}

/**
 * REST Countries v5 success envelope (`data.objects`).
 */
export interface RestCountriesV5Response {
  data: {
    objects: RestCountryV5[];
    meta?: RestCountriesV5Meta;
  };
}

/**
 * REST Countries v5 error payload (`errors`).
 */
export interface RestCountriesV5ErrorItem {
  message: string;
  code?: string;
}

export interface RestCountriesV5ErrorResponse {
  success?: boolean;
  data?: null;
  errors?: RestCountriesV5ErrorItem[];
}

/**
 * Normalized lightweight country summary used in Home, Smart Search, and Favourites lists.
 */
export interface CountrySummary {
  cca2: string;
  cca3: string;
  commonName: string;
  officialName: string;
  capital: string | null;
  region: string;
  population: number;
  flagEmoji: string | null;
  flagPngUrl: string | null;
  flagSvgUrl: string | null;
  flagAlt: string | null;
}

/**
 * Normalized full country profile rendered on Country Details (fetched by country code).
 */
export interface CountryDetails extends CountrySummary {
  capitals: string[];
  subregion: string | null;
  continents: string[];
  areaKm2: number | null;
  languages: string[];
  currencies: {
    code: string;
    name: string;
    symbol: string | null;
  }[];
  timezones: string[];
  borders: string[];
  callingCodes: string[];
  tlds: string[];
  landlocked: boolean | null;
  independent: boolean | null;
  unMember: boolean | null;
  description: string | null;
  coatOfArmsUrl: string | null;
  coordinates: {
    lat: number;
    lng: number;
  } | null;
  maps: {
    googleMaps: string | null;
    openStreetMaps: string | null;
  };
}

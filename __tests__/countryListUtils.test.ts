import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  filterCountriesByName,
  formatPopulation,
  getCountryDisplayCapital,
  getCountryDisplayRegion,
  resolveCountryFlagImageUrl,
  sortCountriesAlphabetically,
} from '@/features/countries/utils/countryListUtils';

const sampleCountries: CountrySummary[] = [
  {
    cca2: 'ZM',
    cca3: 'ZMB',
    commonName: 'Zambia',
    officialName: 'Republic of Zambia',
    capital: 'Lusaka',
    region: 'Africa',
    population: 18383956,
    flagEmoji: '🇿🇲',
    flagPngUrl: 'https://flagcdn.com/w320/zm.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Zambia',
  },
  {
    cca2: 'CI',
    cca3: 'CIV',
    commonName: "Côte d'Ivoire",
    officialName: "Republic of Côte d'Ivoire",
    capital: 'Yamoussoukro',
    region: 'Africa',
    population: 26378275,
    flagEmoji: '🇨🇮',
    flagPngUrl: 'https://flagcdn.com/w320/ci.png',
    flagSvgUrl: null,
    flagAlt: "Flag of Côte d'Ivoire",
  },
  {
    cca2: 'LK',
    cca3: 'LKA',
    commonName: 'Sri Lanka',
    officialName: 'Democratic Socialist Republic of Sri Lanka',
    capital: 'Sri Jayawardenepura Kotte',
    region: 'Asia',
    population: 21919000,
    flagEmoji: '🇱🇰',
    flagPngUrl: 'https://flagcdn.com/w320/lk.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Sri Lanka',
  },
  {
    cca2: 'AX',
    cca3: 'ALA',
    commonName: 'Åland Islands',
    officialName: 'Åland Islands',
    capital: 'Mariehamn',
    region: 'Europe',
    population: 29458,
    flagEmoji: '🇦🇽',
    flagPngUrl: 'https://flagcdn.com/w320/ax.png',
    flagSvgUrl: null,
    flagAlt: 'Flag of Åland Islands',
  },
];

describe('countryListUtils', () => {
  it('sorts countries alphabetically (including special characters) without mutating the source array', () => {
    const originalCopy = [...sampleCountries];
    const sorted = sortCountriesAlphabetically(sampleCountries);

    expect(sampleCountries).toEqual(originalCopy);
    expect(sorted).not.toBe(sampleCountries);
    expect(sorted.map((country) => country.cca2)).toEqual([
      'AX',
      'CI',
      'LK',
      'ZM',
    ]);
  });

  it('filters countries case-insensitively by common or official name and restores all when blank', () => {
    expect(filterCountriesByName(sampleCountries, '   ')).toHaveLength(4);
    expect(
      filterCountriesByName(sampleCountries, 'lanka').map((c) => c.cca2),
    ).toEqual(['LK']);
    expect(
      filterCountriesByName(sampleCountries, 'DEMOCRATIC SOCIALIST').map(
        (c) => c.cca2,
      ),
    ).toEqual(['LK']);
    expect(filterCountriesByName(sampleCountries, 'Atlantis')).toEqual([]);
  });

  it('formats populations with grouping separators and falls back cleanly when missing', () => {
    expect(formatPopulation(21919000)).toBe('21,919,000');
    expect(formatPopulation(0)).toBe('Population unavailable');
    expect(formatPopulation(-10)).toBe('Population unavailable');
    expect(formatPopulation(Number.NaN)).toBe('Population unavailable');
    expect(formatPopulation(null)).toBe('Population unavailable');
    expect(formatPopulation(undefined)).toBe('Population unavailable');
  });

  it('provides clean display fallbacks for missing capital, region, and flag URLs', () => {
    expect(getCountryDisplayCapital('Tokyo')).toBe('Tokyo');
    expect(getCountryDisplayCapital('   ')).toBe('Capital unavailable');
    expect(getCountryDisplayCapital(null)).toBe('Capital unavailable');

    expect(getCountryDisplayRegion('Asia')).toBe('Asia');
    expect(getCountryDisplayRegion('Unknown')).toBe('Region unavailable');
    expect(getCountryDisplayRegion(null)).toBe('Region unavailable');

    expect(resolveCountryFlagImageUrl('https://flagcdn.com/w320/lk.png')).toBe(
      'https://flagcdn.com/w320/lk.png',
    );
    expect(resolveCountryFlagImageUrl('ftp://example.com/flag.png')).toBeNull();
    expect(resolveCountryFlagImageUrl(null)).toBeNull();
  });
});

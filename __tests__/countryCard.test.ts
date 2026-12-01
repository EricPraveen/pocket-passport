import React from 'react';
import { Image, Pressable } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@/features/favourites/hooks/useFavourites', () => ({
  useFavourites: jest.fn(() => ({
    countryCodes: [],
    isLoading: false,
    isInitialized: true,
    loadError: null,
    persistenceError: null,
    isFavourite: () => false,
    isPending: () => false,
    addFavouriteCountry: jest.fn(),
    removeFavouriteCountry: jest.fn(),
    toggleFavourite: jest.fn(),
    reloadFavourites: jest.fn(),
    clearPersistenceError: jest.fn(),
  })),
}));

type ElementNode = React.ReactElement<Record<string, unknown>>;

function collectElements(
  node: React.ReactNode,
  predicate: (el: ElementNode) => boolean,
  acc: ElementNode[] = [],
): ElementNode[] {
  if (
    !node ||
    typeof node === 'boolean' ||
    typeof node === 'string' ||
    typeof node === 'number'
  ) {
    return acc;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => collectElements(child, predicate, acc));
    return acc;
  }
  if (React.isValidElement(node)) {
    const el = node as ElementNode;
    if (predicate(el)) {
      acc.push(el);
    }
    if (el.props && 'children' in el.props) {
      collectElements(el.props.children as React.ReactNode, predicate, acc);
    }
  }
  return acc;
}

function getTextContent(tree: React.JSX.Element): string[] {
  return collectElements(tree, (el) => el.type === AppText).map((el) =>
    String(el.props.children),
  );
}

const sriLanka: CountrySummary = {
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
  flagAlt: 'The flag of Sri Lanka.',
};

describe('CountryCard', () => {
  let stateSlots: unknown[] = [];
  let hookIndex = 0;

  const CardRenderer = (
    CountryCard as unknown as {
      type: (props: {
        country: CountrySummary;
        onPress: (code: string) => void;
      }) => React.JSX.Element;
    }
  ).type;

  function renderCard(
    country: CountrySummary,
    onPress = jest.fn(),
  ): React.JSX.Element {
    hookIndex = 0;
    return CardRenderer({ country, onPress });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    stateSlots = [];
    hookIndex = 0;

    jest
      .spyOn(React, 'useState')
      .mockImplementation(((initialState: unknown) => {
        const currentIndex = hookIndex++;
        if (!(currentIndex in stateSlots)) {
          stateSlots[currentIndex] =
            typeof initialState === 'function'
              ? (initialState as () => unknown)()
              : initialState;
        }
        const setState = (updater: unknown) => {
          stateSlots[currentIndex] =
            typeof updater === 'function'
              ? (updater as (prev: unknown) => unknown)(
                  stateSlots[currentIndex],
                )
              : updater;
        };
        return [stateSlots[currentIndex], setState];
      }) as typeof React.useState);
    jest.spyOn(React, 'useContext').mockReturnValue(theme);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders country name, official name, capital, region, formatted population, and flag image', () => {
    const onPress = jest.fn();
    const tree = renderCard(sriLanka, onPress);
    const texts = getTextContent(tree);

    expect(texts).toContain('Sri Lanka');
    expect(texts).toContain('Democratic Socialist Republic of Sri Lanka');
    expect(texts).toContain('Asia');
    expect(texts).toContain('Sri Jayawardenepura Kotte');
    expect(texts).toContain('21,919,000');

    const images = collectElements(tree, (el) => el.type === Image);
    expect(images).toHaveLength(1);
    expect(images[0].props.source).toEqual({
      uri: 'https://flagcdn.com/w320/lk.png',
    });
    expect(images[0].props.resizeMode).toBe('contain');
    expect(images[0].props.accessibilityLabel).toBe('The flag of Sri Lanka.');

    const pressables = collectElements(tree, (el) => el.type === Pressable);
    expect(pressables).toHaveLength(1);
    (pressables[0].props.onPress as () => void)();
    expect(onPress).toHaveBeenCalledWith('LK');

    const favButtons = collectElements(
      tree,
      (el) => el.type === FavouriteButton,
    );
    expect(favButtons).toHaveLength(1);
    expect(favButtons[0].props.countryCode).toBe('LK');
    expect(favButtons[0].props.countryName).toBe('Sri Lanka');
  });

  it('falls back to emoji or icon when flag URL is missing or image loading fails', () => {
    let tree = renderCard(sriLanka);
    const image = collectElements(tree, (el) => el.type === Image)[0];
    (image.props.onError as () => void)();

    tree = renderCard(sriLanka);
    expect(collectElements(tree, (el) => el.type === Image)).toHaveLength(0);
    expect(getTextContent(tree)).toContain('🇱🇰');

    stateSlots = [];
    const noFlagNoEmoji: CountrySummary = {
      ...sriLanka,
      flagEmoji: null,
      flagPngUrl: null,
    };
    const fallbackTree = renderCard(noFlagNoEmoji);
    const flagIcons = collectElements(
      fallbackTree,
      (el) => el.type === AppIcon && el.props.name === 'flag',
    );
    expect(flagIcons).toHaveLength(1);
  });

  it('handles missing optional fields safely with clean fallback copy', () => {
    const minimalCountry: CountrySummary = {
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
    };

    const tree = renderCard(minimalCountry);
    const texts = getTextContent(tree);

    expect(texts).toContain('Antarctica');
    expect(texts).toContain('Antarctic');
    expect(texts).toContain('Capital unavailable');
    expect(texts).toContain('Population unavailable');
    expect(texts.join(' ')).not.toContain('undefined');
    expect(texts.join(' ')).not.toContain('null');
  });
});

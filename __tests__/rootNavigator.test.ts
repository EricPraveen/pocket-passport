import React from 'react';

import { AppScreen } from '@/components/ui';
import { restoreAuthSession } from '@/features/auth/services/authSession';
import type { AuthStatus } from '@/features/auth/types/auth.types';
import { loadCompletedCountriesFromStorage } from '@/features/completed/services/completedSession';
import { loadFavouritesFromStorage } from '@/features/favourites/services/favouritesSession';
import { RootNavigator } from '@/navigation/RootNavigator';
import { AuthStack } from '@/navigation/stacks/AuthStack';
import { MainStack } from '@/navigation/stacks/MainStack';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));

jest.mock('@/features/auth/services/authSession', () => ({
  restoreAuthSession: jest.fn(),
}));

jest.mock('@/features/favourites/services/favouritesSession', () => ({
  loadFavouritesFromStorage: jest.fn(),
}));

jest.mock('@/features/completed/services/completedSession', () => ({
  loadCompletedCountriesFromStorage: jest.fn(),
}));

const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedRestoreAuthSession = jest.mocked(restoreAuthSession);
const mockedLoadFavourites = jest.mocked(loadFavouritesFromStorage);
const mockedLoadCompleted = jest.mocked(loadCompletedCountriesFromStorage);

describe('RootNavigator auth-state gating', () => {
  const mockDispatch = jest.fn() as ReturnType<typeof useAppDispatch>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAppDispatch.mockReturnValue(mockDispatch);
    jest.spyOn(React, 'useEffect').mockImplementation((effect) => {
      effect();
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function renderWithStatus(status: AuthStatus) {
    mockedUseAppSelector.mockReturnValue(status);
    return RootNavigator();
  }

  it('renders loading screen while authentication status is initializing and triggers session restoration', () => {
    const tree = renderWithStatus('initializing');

    expect(tree.type).toBe(AppScreen);
    expect(mockedRestoreAuthSession).toHaveBeenCalledWith(mockDispatch);
    expect(mockedLoadFavourites).toHaveBeenCalledWith(mockDispatch);
    expect(mockedLoadCompleted).toHaveBeenCalledWith(mockDispatch);
  });

  it('renders AuthStack when authentication status is unauthenticated', () => {
    const tree = renderWithStatus('unauthenticated');

    expect(tree.type).toBe(AuthStack);
  });

  it('renders MainStack when authentication status is authenticated', () => {
    const tree = renderWithStatus('authenticated');

    expect(tree.type).toBe(MainStack);
  });
});

import React from 'react';

import {
  addCountryToFavourites,
  loadFavouritesFromStorage,
  removeCountryFromFavourites,
  toggleCountryFavourite,
} from '@/features/favourites/services/favouritesSession';
import {
  clearFavouritesPersistenceError,
  selectFavouritesState,
} from '@/features/favourites/state/favouritesSlice';
import type { FavouritesMutationResult } from '@/features/favourites/types/favourite.types';
import { normalizeFavouriteCode } from '@/features/favourites/utils/favouritesUtils';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';

export interface UseFavouritesResult {
  countryCodes: string[];
  isLoading: boolean;
  isInitialized: boolean;
  loadError: string | null;
  persistenceError: string | null;
  isFavourite: (countryCode: string) => boolean;
  isPending: (countryCode: string) => boolean;
  addFavouriteCountry: (countryCode: string) => Promise<FavouritesMutationResult>;
  removeFavouriteCountry: (
    countryCode: string,
  ) => Promise<FavouritesMutationResult>;
  toggleFavourite: (countryCode: string) => Promise<FavouritesMutationResult>;
  reloadFavourites: () => Promise<void>;
  clearPersistenceError: () => void;
}

/**
 * Shared React hook exposing synchronized Redux + AsyncStorage favourites state and actions.
 */
export function useFavourites(): UseFavouritesResult {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const state = useAppSelector(selectFavouritesState);

  const isFavourite = React.useCallback(
    (countryCode: string) => {
      const code = normalizeFavouriteCode(countryCode);
      return code.length > 0 && state.countryCodes.includes(code);
    },
    [state.countryCodes],
  );

  const isPending = React.useCallback(
    (countryCode: string) => {
      const code = normalizeFavouriteCode(countryCode);
      return code.length > 0 && state.pendingCodes.includes(code);
    },
    [state.pendingCodes],
  );

  const addFavouriteCountry = React.useCallback(
    (countryCode: string) =>
      addCountryToFavourites(dispatch, store.getState, countryCode),
    [dispatch, store],
  );

  const removeFavouriteCountry = React.useCallback(
    (countryCode: string) =>
      removeCountryFromFavourites(dispatch, store.getState, countryCode),
    [dispatch, store],
  );

  const toggleFavourite = React.useCallback(
    (countryCode: string) =>
      toggleCountryFavourite(dispatch, store.getState, countryCode),
    [dispatch, store],
  );

  const reloadFavourites = React.useCallback(async () => {
    await loadFavouritesFromStorage(dispatch);
  }, [dispatch]);

  const handleClearPersistenceError = React.useCallback(() => {
    dispatch(clearFavouritesPersistenceError());
  }, [dispatch]);

  return {
    countryCodes: state.countryCodes,
    isLoading: state.isLoading,
    isInitialized: state.isInitialized,
    loadError: state.loadError,
    persistenceError: state.persistenceError,
    isFavourite,
    isPending,
    addFavouriteCountry,
    removeFavouriteCountry,
    toggleFavourite,
    reloadFavourites,
    clearPersistenceError: handleClearPersistenceError,
  };
}

import {
  type FavouritesRootSlice,
  addFavourite,
  clearFavouritesPersistenceError,
  initializeFavourites,
  removeFavourite,
  replaceFavourites,
  setFavouritePending,
  setFavouritesLoadError,
  setFavouritesLoading,
  setFavouritesPersistenceError,
} from '@/features/favourites/state/favouritesSlice';
import {
  getFavourites,
  saveFavourites,
} from '@/features/favourites/storage/favouritesStorage';
import type { FavouritesMutationResult } from '@/features/favourites/types/favourite.types';
import { normalizeFavouriteCode } from '@/features/favourites/utils/favouritesUtils';
import type { AppDispatch } from '@/store';

export interface LoadFavouritesResult {
  success: boolean;
  countryCodes: string[];
  error: string | null;
}

/**
 * Loads persisted favourite country codes from AsyncStorage into Redux on startup
 * (or retry), handling read failures cleanly without crashing.
 */
export async function loadFavouritesFromStorage(
  dispatch: AppDispatch,
): Promise<LoadFavouritesResult> {
  dispatch(setFavouritesLoading());

  try {
    const countryCodes = await getFavourites();
    dispatch(initializeFavourites(countryCodes));
    return {
      success: true,
      countryCodes,
      error: null,
    };
  } catch {
    const message =
      'Unable to load saved favourite countries from local storage.';
    dispatch(setFavouritesLoadError(message));
    return {
      success: false,
      countryCodes: [],
      error: message,
    };
  }
}

async function applyFavouriteMutation(
  dispatch: AppDispatch,
  getState: () => FavouritesRootSlice,
  rawCountryCode: string,
  actionType: 'add' | 'remove',
): Promise<FavouritesMutationResult> {
  const code = normalizeFavouriteCode(rawCountryCode);
  if (code.length === 0) {
    return {
      success: false,
      isFavourite: false,
      error: 'A valid country code is required.',
    };
  }

  const currentState = getState().favourites;
  if (currentState.pendingCodes.includes(code)) {
    return {
      success: false,
      isFavourite: currentState.countryCodes.includes(code),
      error: null,
    };
  }

  const previousCodes = currentState.countryCodes;
  const alreadyFavourite = previousCodes.includes(code);

  if (actionType === 'add' && alreadyFavourite) {
    return {
      success: true,
      isFavourite: true,
      error: null,
    };
  }

  if (actionType === 'remove' && !alreadyFavourite) {
    return {
      success: true,
      isFavourite: false,
      error: null,
    };
  }

  const nextCodes =
    actionType === 'add'
      ? [...previousCodes, code]
      : previousCodes.filter((item) => item !== code);

  dispatch(clearFavouritesPersistenceError());
  dispatch(setFavouritePending({ code, pending: true }));

  if (actionType === 'add') {
    dispatch(addFavourite(code));
  } else {
    dispatch(removeFavourite(code));
  }

  try {
    await saveFavourites(nextCodes);
    return {
      success: true,
      isFavourite: actionType === 'add',
      error: null,
    };
  } catch {
    // Roll back optimistic Redux change so in-memory state stays faithful to local storage.
    dispatch(replaceFavourites(previousCodes));
    const message =
      'Could not save your favourites update locally. Please try again.';
    dispatch(setFavouritesPersistenceError(message));
    return {
      success: false,
      isFavourite: alreadyFavourite,
      error: message,
    };
  } finally {
    dispatch(setFavouritePending({ code, pending: false }));
  }
}

export function addCountryToFavourites(
  dispatch: AppDispatch,
  getState: () => FavouritesRootSlice,
  countryCode: string,
): Promise<FavouritesMutationResult> {
  return applyFavouriteMutation(dispatch, getState, countryCode, 'add');
}

export function removeCountryFromFavourites(
  dispatch: AppDispatch,
  getState: () => FavouritesRootSlice,
  countryCode: string,
): Promise<FavouritesMutationResult> {
  return applyFavouriteMutation(dispatch, getState, countryCode, 'remove');
}

export function toggleCountryFavourite(
  dispatch: AppDispatch,
  getState: () => FavouritesRootSlice,
  countryCode: string,
): Promise<FavouritesMutationResult> {
  const code = normalizeFavouriteCode(countryCode);
  const isCurrentlyFavourite =
    code.length > 0 && getState().favourites.countryCodes.includes(code);

  return applyFavouriteMutation(
    dispatch,
    getState,
    code,
    isCurrentlyFavourite ? 'remove' : 'add',
  );
}

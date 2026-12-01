import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  normalizeFavouriteCode,
  normalizeFavouriteCodes,
} from '@/features/favourites/utils/favouritesUtils';
import type { FavouritesState } from '@/features/favourites/types/favourite.types';

const initialState: FavouritesState = {
  countryCodes: [],
  isLoading: false,
  isInitialized: false,
  pendingCodes: [],
  loadError: null,
  persistenceError: null,
};

interface SetPendingPayload {
  code: string;
  pending: boolean;
}

export const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    setFavouritesLoading: (state) => {
      state.isLoading = true;
      state.loadError = null;
    },
    initializeFavourites: (state, action: PayloadAction<string[]>) => {
      state.countryCodes = normalizeFavouriteCodes(action.payload);
      state.isLoading = false;
      state.isInitialized = true;
      state.loadError = null;
    },
    setFavouritesLoadError: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isInitialized = true;
      state.loadError = action.payload;
    },
    addFavourite: (state, action: PayloadAction<string>) => {
      const code = normalizeFavouriteCode(action.payload);
      if (code.length === 0 || state.countryCodes.includes(code)) {
        return;
      }
      state.countryCodes.push(code);
    },
    removeFavourite: (state, action: PayloadAction<string>) => {
      const code = normalizeFavouriteCode(action.payload);
      state.countryCodes = state.countryCodes.filter((item) => item !== code);
    },
    replaceFavourites: (state, action: PayloadAction<string[]>) => {
      state.countryCodes = normalizeFavouriteCodes(action.payload);
    },
    setFavouritePending: (state, action: PayloadAction<SetPendingPayload>) => {
      const code = normalizeFavouriteCode(action.payload.code);
      if (action.payload.pending) {
        if (code.length > 0 && !state.pendingCodes.includes(code)) {
          state.pendingCodes.push(code);
        }
      } else {
        state.pendingCodes = state.pendingCodes.filter((item) => item !== code);
      }
    },
    setFavouritesPersistenceError: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.persistenceError = action.payload;
    },
    clearFavouritesPersistenceError: (state) => {
      state.persistenceError = null;
    },
  },
});

export const {
  setFavouritesLoading,
  initializeFavourites,
  setFavouritesLoadError,
  addFavourite,
  removeFavourite,
  replaceFavourites,
  setFavouritePending,
  setFavouritesPersistenceError,
  clearFavouritesPersistenceError,
} = favouritesSlice.actions;

export const favouritesReducer = favouritesSlice.reducer;

export interface FavouritesRootSlice {
  favourites: FavouritesState;
}

export const selectFavouritesState = (
  state: FavouritesRootSlice,
): FavouritesState => state.favourites;

export const selectFavouriteCountryCodes = (
  state: FavouritesRootSlice,
): string[] => state.favourites.countryCodes;

export const selectFavouritesIsLoading = (
  state: FavouritesRootSlice,
): boolean => state.favourites.isLoading;

export const selectFavouritesIsInitialized = (
  state: FavouritesRootSlice,
): boolean => state.favourites.isInitialized;

export const selectFavouritesLoadError = (
  state: FavouritesRootSlice,
): string | null => state.favourites.loadError;

export const selectFavouritesPersistenceError = (
  state: FavouritesRootSlice,
): string | null => state.favourites.persistenceError;

export const selectIsFavouriteCountry = (
  state: FavouritesRootSlice,
  countryCode: string,
): boolean => {
  const normalized = normalizeFavouriteCode(countryCode);
  return (
    normalized.length > 0 && state.favourites.countryCodes.includes(normalized)
  );
};

export const selectIsFavouritePending = (
  state: FavouritesRootSlice,
  countryCode: string,
): boolean => {
  const normalized = normalizeFavouriteCode(countryCode);
  return (
    normalized.length > 0 && state.favourites.pendingCodes.includes(normalized)
  );
};

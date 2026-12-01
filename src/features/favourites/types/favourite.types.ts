/**
 * Serializable Redux state for locally persisted favourite countries.
 * Stores only normalized cca2 country codes rather than full API objects.
 */
export interface FavouritesState {
  countryCodes: string[];
  isLoading: boolean;
  isInitialized: boolean;
  pendingCodes: string[];
  loadError: string | null;
  persistenceError: string | null;
}

/**
 * Versioned payload stored in AsyncStorage under FAVOURITES_STORAGE_KEY.
 */
export interface PersistedFavouritesPayload {
  version: 1;
  countryCodes: string[];
}

export interface FavouritesMutationResult {
  success: boolean;
  isFavourite: boolean;
  error: string | null;
}

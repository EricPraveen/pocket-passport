import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PersistedFavouritesPayload } from '@/features/favourites/types/favourite.types';
import { normalizeFavouriteCodes } from '@/features/favourites/utils/favouritesUtils';

export const FAVOURITES_STORAGE_KEY = 'pocket_passport_favourites_v1';

/**
 * Typed error raised when AsyncStorage read, write, or clear operations fail.
 */
export class FavouritesStorageError extends Error {
  public readonly operation: 'get' | 'save' | 'clear';

  constructor(
    operation: 'get' | 'save' | 'clear',
    message: string,
    cause?: unknown,
  ) {
    super(message);
    this.name = 'FavouritesStorageError';
    this.operation = operation;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

function parsePersistedCodes(raw: string | null): string[] {
  if (!raw || raw.trim().length === 0) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return normalizeFavouriteCodes(parsed);
    }

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'countryCodes' in parsed &&
      Array.isArray((parsed as { countryCodes: unknown }).countryCodes)
    ) {
      return normalizeFavouriteCodes(
        (parsed as { countryCodes: unknown[] }).countryCodes,
      );
    }

    return [];
  } catch {
    return [];
  }
}

/**
 * Reads persisted favourite country codes from AsyncStorage.
 * Returns [] when no data exists or if stored JSON is corrupted/invalid,
 * and throws FavouritesStorageError when AsyncStorage fails to read.
 */
export async function getFavourites(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    return parsePersistedCodes(raw);
  } catch (error) {
    throw new FavouritesStorageError(
      'get',
      'Failed to read favourite countries from local storage.',
      error,
    );
  }
}

/**
 * Persists normalized favourite country codes into AsyncStorage.
 */
export async function saveFavourites(
  countryCodes: readonly string[],
): Promise<void> {
  const payload: PersistedFavouritesPayload = {
    version: 1,
    countryCodes: normalizeFavouriteCodes(countryCodes),
  };

  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    throw new FavouritesStorageError(
      'save',
      'Failed to save favourite countries to local storage.',
      error,
    );
  }
}

/**
 * Clears all saved favourite country codes from AsyncStorage.
 */
export async function clearFavourites(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVOURITES_STORAGE_KEY);
  } catch (error) {
    throw new FavouritesStorageError(
      'clear',
      'Failed to clear favourite countries from local storage.',
      error,
    );
  }
}

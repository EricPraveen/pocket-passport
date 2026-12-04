import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PersistedCompletedPayload } from '@/features/completed/types/completed.types';
import { normalizeCompletedCodes } from '@/features/completed/utils/completedUtils';

export const COMPLETED_STORAGE_KEY = 'pocket_passport_completed_v1';

/**
 * Typed error raised when AsyncStorage read, write, or clear operations fail.
 */
export class CompletedStorageError extends Error {
  public readonly operation: 'get' | 'save' | 'clear';

  constructor(
    operation: 'get' | 'save' | 'clear',
    message: string,
    cause?: unknown,
  ) {
    super(message);
    this.name = 'CompletedStorageError';
    this.operation = operation;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

function parsePersistedCompletedCodes(raw: string | null): string[] {
  if (!raw || raw.trim().length === 0) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      return normalizeCompletedCodes(parsed);
    }

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'countryCodes' in parsed &&
      Array.isArray((parsed as { countryCodes: unknown }).countryCodes)
    ) {
      return normalizeCompletedCodes(
        (parsed as { countryCodes: unknown[] }).countryCodes,
      );
    }

    return [];
  } catch {
    return [];
  }
}

/**
 * Reads persisted completed country codes from AsyncStorage.
 * Returns [] when no data exists or if stored JSON is corrupted/invalid,
 * and throws CompletedStorageError when AsyncStorage fails to read.
 */
export async function getCompletedCountries(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(COMPLETED_STORAGE_KEY);
    return parsePersistedCompletedCodes(raw);
  } catch (error) {
    throw new CompletedStorageError(
      'get',
      'Failed to read completed countries from local storage.',
      error,
    );
  }
}

/**
 * Persists normalized completed country codes into AsyncStorage.
 */
export async function saveCompletedCountries(
  countryCodes: readonly string[],
): Promise<void> {
  const payload: PersistedCompletedPayload = {
    version: 1,
    countryCodes: normalizeCompletedCodes(countryCodes),
  };

  try {
    await AsyncStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    throw new CompletedStorageError(
      'save',
      'Failed to save completed countries to local storage.',
      error,
    );
  }
}

/**
 * Clears all saved completed country codes from AsyncStorage.
 */
export async function clearCompletedCountries(): Promise<void> {
  try {
    await AsyncStorage.removeItem(COMPLETED_STORAGE_KEY);
  } catch (error) {
    throw new CompletedStorageError(
      'clear',
      'Failed to clear completed countries from local storage.',
      error,
    );
  }
}

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ThemeMode } from './colors';

export const THEME_STORAGE_KEY = 'pocket_passport_theme_mode_v1';

/**
 * Typed error raised when AsyncStorage read, write, or clear fails for theme preference.
 */
export class ThemeStorageError extends Error {
  public readonly operation: 'get' | 'save' | 'clear';

  constructor(
    operation: 'get' | 'save' | 'clear',
    message: string,
    cause?: unknown,
  ) {
    super(message);
    this.name = 'ThemeStorageError';
    this.operation = operation;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function parseStoredThemeMode(raw: string | null): ThemeMode {
  if (!raw || raw.trim().length === 0) {
    return 'light';
  }

  const trimmed = raw.trim();
  if (isValidThemeMode(trimmed)) {
    return trimmed;
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (isValidThemeMode(parsed)) {
      return parsed;
    }
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'mode' in parsed &&
      isValidThemeMode((parsed as { mode: unknown }).mode)
    ) {
      return (parsed as { mode: ThemeMode }).mode;
    }
  } catch {
    return 'light';
  }

  return 'light';
}

/**
 * Reads the persisted theme preference from AsyncStorage.
 * Missing or invalid values fall back cleanly to 'light'.
 * Throws ThemeStorageError if AsyncStorage itself rejects.
 */
export async function getSavedThemeMode(): Promise<ThemeMode> {
  try {
    const raw = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return parseStoredThemeMode(raw);
  } catch (error) {
    throw new ThemeStorageError(
      'get',
      'Failed to read saved theme preference from local storage.',
      error,
    );
  }
}

/**
 * Persists only the selected theme mode string ('light' | 'dark') in AsyncStorage.
 */
export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch (error) {
    throw new ThemeStorageError(
      'save',
      'Failed to save theme preference to local storage.',
      error,
    );
  }
}

/**
 * Clears any saved theme preference from AsyncStorage.
 */
export async function clearSavedThemeMode(): Promise<void> {
  try {
    await AsyncStorage.removeItem(THEME_STORAGE_KEY);
  } catch (error) {
    throw new ThemeStorageError(
      'clear',
      'Failed to clear saved theme preference from local storage.',
      error,
    );
  }
}

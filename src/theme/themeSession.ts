import type { AppDispatch } from '@/store';

import type { ThemeMode } from './colors';
import {
  type ThemeRootSlice,
  initializeTheme,
  setThemeLoading,
  setThemeMode,
  setThemePersistenceError,
} from './themeSlice';
import { getSavedThemeMode, saveThemeMode } from './themeStorage';

export interface ThemePersistenceResult {
  success: boolean;
  mode: ThemeMode;
  error: string | null;
}

/**
 * Restores the user's saved Light/Dark theme preference before displaying main UI.
 * Falls back safely to 'light' and marks initialization complete even if storage fails.
 */
export async function restoreThemePreference(
  dispatch: AppDispatch,
): Promise<ThemePersistenceResult> {
  dispatch(setThemeLoading());

  try {
    const mode = await getSavedThemeMode();
    dispatch(initializeTheme(mode));
    return {
      success: true,
      mode,
      error: null,
    };
  } catch {
    dispatch(initializeTheme('light'));
    const message = 'Unable to restore saved theme preference. Using Light Mode.';
    dispatch(setThemePersistenceError(message));
    return {
      success: false,
      mode: 'light',
      error: message,
    };
  }
}

/**
 * Updates active Redux theme mode immediately and persists it to AsyncStorage.
 */
export async function updateThemePreference(
  dispatch: AppDispatch,
  mode: ThemeMode,
): Promise<ThemePersistenceResult> {
  dispatch(setThemeMode(mode));

  try {
    await saveThemeMode(mode);
    return {
      success: true,
      mode,
      error: null,
    };
  } catch {
    const message = 'Unable to save theme preference locally.';
    dispatch(setThemePersistenceError(message));
    return {
      success: false,
      mode,
      error: message,
    };
  }
}

export function toggleThemePreference(
  dispatch: AppDispatch,
  getState: () => ThemeRootSlice,
): Promise<ThemePersistenceResult> {
  const nextMode: ThemeMode =
    getState().theme.mode === 'dark' ? 'light' : 'dark';
  return updateThemePreference(dispatch, nextMode);
}

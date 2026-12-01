import React from 'react';

import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';

import type { ThemeMode } from './colors';
import type { ThemePersistenceResult } from './themeSession';
import { toggleThemePreference, updateThemePreference } from './themeSession';
import {
  selectIsDarkMode,
  selectThemeIsInitialized,
  selectThemeMode,
  selectThemePersistenceError,
} from './themeSlice';

export interface UseThemePreferenceResult {
  mode: ThemeMode;
  isDark: boolean;
  isInitialized: boolean;
  persistenceError: string | null;
  setMode: (mode: ThemeMode) => Promise<ThemePersistenceResult>;
  toggleTheme: () => Promise<ThemePersistenceResult>;
}

/**
 * Hook for reading and toggling the persisted Light/Dark theme preference.
 */
export function useThemePreference(): UseThemePreferenceResult {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const mode = useAppSelector(selectThemeMode);
  const isDark = useAppSelector(selectIsDarkMode);
  const isInitialized = useAppSelector(selectThemeIsInitialized);
  const persistenceError = useAppSelector(selectThemePersistenceError);

  const setMode = React.useCallback(
    (nextMode: ThemeMode) => updateThemePreference(dispatch, nextMode),
    [dispatch],
  );

  const toggleTheme = React.useCallback(
    () => toggleThemePreference(dispatch, store.getState),
    [dispatch, store],
  );

  return {
    mode,
    isDark,
    isInitialized,
    persistenceError,
    setMode,
    toggleTheme,
  };
}

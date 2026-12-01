import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ThemeMode } from './colors';

export interface ThemeState {
  mode: ThemeMode;
  isInitialized: boolean;
  isLoading: boolean;
  persistenceError: string | null;
}

const initialState: ThemeState = {
  mode: 'light',
  isInitialized: false,
  isLoading: false,
  persistenceError: null,
};

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeLoading: (state) => {
      state.isLoading = true;
      state.persistenceError = null;
    },
    initializeTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      state.isInitialized = true;
      state.isLoading = false;
    },
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.mode = action.payload;
      state.persistenceError = null;
    },
    toggleThemeMode: (state) => {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      state.persistenceError = null;
    },
    setThemePersistenceError: (state, action: PayloadAction<string | null>) => {
      state.persistenceError = action.payload;
    },
  },
});

export const {
  setThemeLoading,
  initializeTheme,
  setThemeMode,
  toggleThemeMode,
  setThemePersistenceError,
} = themeSlice.actions;

export const themeReducer = themeSlice.reducer;

export interface ThemeRootSlice {
  theme: ThemeState;
}

export const selectThemeState = (state: ThemeRootSlice): ThemeState =>
  state.theme;

export const selectThemeMode = (state: ThemeRootSlice): ThemeMode =>
  state.theme.mode;

export const selectIsDarkMode = (state: ThemeRootSlice): boolean =>
  state.theme.mode === 'dark';

export const selectThemeIsInitialized = (state: ThemeRootSlice): boolean =>
  state.theme.isInitialized;

export const selectThemeIsLoading = (state: ThemeRootSlice): boolean =>
  state.theme.isLoading;

export const selectThemePersistenceError = (
  state: ThemeRootSlice,
): string | null => state.theme.persistenceError;

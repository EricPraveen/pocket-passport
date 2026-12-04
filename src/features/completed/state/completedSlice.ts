import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { CompletedCountriesState } from '@/features/completed/types/completed.types';
import {
  normalizeCompletedCode,
  normalizeCompletedCodes,
} from '@/features/completed/utils/completedUtils';

const initialState: CompletedCountriesState = {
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

export const completedSlice = createSlice({
  name: 'completed',
  initialState,
  reducers: {
    setCompletedLoading: (state) => {
      state.isLoading = true;
      state.loadError = null;
    },
    initializeCompletedCountries: (state, action: PayloadAction<string[]>) => {
      state.countryCodes = normalizeCompletedCodes(action.payload);
      state.isLoading = false;
      state.isInitialized = true;
      state.loadError = null;
    },
    setCompletedLoadError: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isInitialized = true;
      state.loadError = action.payload;
    },
    addCompletedCountry: (state, action: PayloadAction<string>) => {
      const code = normalizeCompletedCode(action.payload);
      if (code.length === 0 || state.countryCodes.includes(code)) {
        return;
      }
      state.countryCodes.push(code);
    },
    removeCompletedCountry: (state, action: PayloadAction<string>) => {
      const code = normalizeCompletedCode(action.payload);
      state.countryCodes = state.countryCodes.filter((item) => item !== code);
    },
    replaceCompletedCountries: (state, action: PayloadAction<string[]>) => {
      state.countryCodes = normalizeCompletedCodes(action.payload);
    },
    setCompletedPending: (state, action: PayloadAction<SetPendingPayload>) => {
      const code = normalizeCompletedCode(action.payload.code);
      if (action.payload.pending) {
        if (code.length > 0 && !state.pendingCodes.includes(code)) {
          state.pendingCodes.push(code);
        }
      } else {
        state.pendingCodes = state.pendingCodes.filter((item) => item !== code);
      }
    },
    setCompletedPersistenceError: (
      state,
      action: PayloadAction<string | null>,
    ) => {
      state.persistenceError = action.payload;
    },
    clearCompletedPersistenceError: (state) => {
      state.persistenceError = null;
    },
  },
});

export const {
  setCompletedLoading,
  initializeCompletedCountries,
  setCompletedLoadError,
  addCompletedCountry,
  removeCompletedCountry,
  replaceCompletedCountries,
  setCompletedPending,
  setCompletedPersistenceError,
  clearCompletedPersistenceError,
} = completedSlice.actions;

export const completedReducer = completedSlice.reducer;

export interface CompletedRootSlice {
  completed: CompletedCountriesState;
}

export const selectCompletedState = (
  state: CompletedRootSlice,
): CompletedCountriesState => state.completed;

export const selectCompletedCountryCodes = (
  state: CompletedRootSlice,
): string[] => state.completed.countryCodes;

export const selectCompletedCount = (state: CompletedRootSlice): number =>
  state.completed.countryCodes.length;

export const selectCompletedIsLoading = (state: CompletedRootSlice): boolean =>
  state.completed.isLoading;

export const selectCompletedIsInitialized = (
  state: CompletedRootSlice,
): boolean => state.completed.isInitialized;

export const selectCompletedLoadError = (
  state: CompletedRootSlice,
): string | null => state.completed.loadError;

export const selectCompletedPersistenceError = (
  state: CompletedRootSlice,
): string | null => state.completed.persistenceError;

export const selectIsCountryCompleted = (
  state: CompletedRootSlice,
  countryCode: string,
): boolean => {
  const normalized = normalizeCompletedCode(countryCode);
  return (
    normalized.length > 0 && state.completed.countryCodes.includes(normalized)
  );
};

export const selectIsCompletedPending = (
  state: CompletedRootSlice,
  countryCode: string,
): boolean => {
  const normalized = normalizeCompletedCode(countryCode);
  return (
    normalized.length > 0 && state.completed.pendingCodes.includes(normalized)
  );
};

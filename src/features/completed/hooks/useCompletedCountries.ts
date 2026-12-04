import React from 'react';

import {
  loadCompletedCountriesFromStorage,
  markCountryCompleted,
  removeCountryFromCompleted,
} from '@/features/completed/services/completedSession';
import {
  clearCompletedPersistenceError,
  selectCompletedState,
} from '@/features/completed/state/completedSlice';
import type { CompletedMutationResult } from '@/features/completed/types/completed.types';
import { normalizeCompletedCode } from '@/features/completed/utils/completedUtils';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';

export interface UseCompletedCountriesResult {
  countryCodes: string[];
  completedCount: number;
  isLoading: boolean;
  isInitialized: boolean;
  loadError: string | null;
  persistenceError: string | null;
  isCompleted: (countryCode: string) => boolean;
  isPending: (countryCode: string) => boolean;
  markAsCompleted: (countryCode: string) => Promise<CompletedMutationResult>;
  removeCompleted: (countryCode: string) => Promise<CompletedMutationResult>;
  reloadCompleted: () => Promise<void>;
  clearPersistenceError: () => void;
}

/**
 * Shared React hook exposing synchronized Redux + AsyncStorage completed-countries
 * state and actions.
 */
export function useCompletedCountries(): UseCompletedCountriesResult {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const state = useAppSelector(selectCompletedState);

  const isCompleted = React.useCallback(
    (countryCode: string) => {
      const code = normalizeCompletedCode(countryCode);
      return code.length > 0 && state.countryCodes.includes(code);
    },
    [state.countryCodes],
  );

  const isPending = React.useCallback(
    (countryCode: string) => {
      const code = normalizeCompletedCode(countryCode);
      return code.length > 0 && state.pendingCodes.includes(code);
    },
    [state.pendingCodes],
  );

  const markAsCompleted = React.useCallback(
    (countryCode: string) =>
      markCountryCompleted(dispatch, store.getState, countryCode),
    [dispatch, store],
  );

  const removeCompleted = React.useCallback(
    (countryCode: string) =>
      removeCountryFromCompleted(dispatch, store.getState, countryCode),
    [dispatch, store],
  );

  const reloadCompleted = React.useCallback(async () => {
    await loadCompletedCountriesFromStorage(dispatch);
  }, [dispatch]);

  const handleClearPersistenceError = React.useCallback(() => {
    dispatch(clearCompletedPersistenceError());
  }, [dispatch]);

  return {
    countryCodes: state.countryCodes,
    completedCount: state.countryCodes.length,
    isLoading: state.isLoading,
    isInitialized: state.isInitialized,
    loadError: state.loadError,
    persistenceError: state.persistenceError,
    isCompleted,
    isPending,
    markAsCompleted,
    removeCompleted,
    reloadCompleted,
    clearPersistenceError: handleClearPersistenceError,
  };
}

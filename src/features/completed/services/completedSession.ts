import {
  type CompletedRootSlice,
  addCompletedCountry,
  clearCompletedPersistenceError,
  initializeCompletedCountries,
  removeCompletedCountry,
  replaceCompletedCountries,
  setCompletedLoadError,
  setCompletedLoading,
  setCompletedPending,
  setCompletedPersistenceError,
} from '@/features/completed/state/completedSlice';
import {
  getCompletedCountries,
  saveCompletedCountries,
} from '@/features/completed/storage/completedStorage';
import type { CompletedMutationResult } from '@/features/completed/types/completed.types';
import { normalizeCompletedCode } from '@/features/completed/utils/completedUtils';
import type { AppDispatch } from '@/store';

export interface LoadCompletedResult {
  success: boolean;
  countryCodes: string[];
  error: string | null;
}

/**
 * Loads persisted completed country codes from AsyncStorage into Redux on startup
 * (or retry), handling read failures cleanly without crashing.
 */
export async function loadCompletedCountriesFromStorage(
  dispatch: AppDispatch,
): Promise<LoadCompletedResult> {
  dispatch(setCompletedLoading());

  try {
    const countryCodes = await getCompletedCountries();
    dispatch(initializeCompletedCountries(countryCodes));
    return {
      success: true,
      countryCodes,
      error: null,
    };
  } catch {
    const message =
      'Unable to load saved completed countries from local storage.';
    dispatch(setCompletedLoadError(message));
    return {
      success: false,
      countryCodes: [],
      error: message,
    };
  }
}

async function applyCompletedMutation(
  dispatch: AppDispatch,
  getState: () => CompletedRootSlice,
  rawCountryCode: string,
  actionType: 'add' | 'remove',
): Promise<CompletedMutationResult> {
  const code = normalizeCompletedCode(rawCountryCode);
  if (code.length === 0) {
    return {
      success: false,
      isCompleted: false,
      error: 'A valid country code is required.',
    };
  }

  const currentState = getState().completed;
  if (currentState.pendingCodes.includes(code)) {
    return {
      success: false,
      isCompleted: currentState.countryCodes.includes(code),
      error: null,
    };
  }

  const previousCodes = currentState.countryCodes;
  const alreadyCompleted = previousCodes.includes(code);

  if (actionType === 'add' && alreadyCompleted) {
    return {
      success: true,
      isCompleted: true,
      error: null,
    };
  }

  if (actionType === 'remove' && !alreadyCompleted) {
    return {
      success: true,
      isCompleted: false,
      error: null,
    };
  }

  const nextCodes =
    actionType === 'add'
      ? [...previousCodes, code]
      : previousCodes.filter((item) => item !== code);

  dispatch(clearCompletedPersistenceError());
  dispatch(setCompletedPending({ code, pending: true }));

  if (actionType === 'add') {
    dispatch(addCompletedCountry(code));
  } else {
    dispatch(removeCompletedCountry(code));
  }

  try {
    await saveCompletedCountries(nextCodes);
    return {
      success: true,
      isCompleted: actionType === 'add',
      error: null,
    };
  } catch {
    // Roll back optimistic Redux change so in-memory state stays faithful to local storage.
    dispatch(replaceCompletedCountries(previousCodes));
    const message =
      'Could not save your completed countries update locally. Please try again.';
    dispatch(setCompletedPersistenceError(message));
    return {
      success: false,
      isCompleted: alreadyCompleted,
      error: message,
    };
  } finally {
    dispatch(setCompletedPending({ code, pending: false }));
  }
}

export function markCountryCompleted(
  dispatch: AppDispatch,
  getState: () => CompletedRootSlice,
  countryCode: string,
): Promise<CompletedMutationResult> {
  return applyCompletedMutation(dispatch, getState, countryCode, 'add');
}

export function removeCountryFromCompleted(
  dispatch: AppDispatch,
  getState: () => CompletedRootSlice,
  countryCode: string,
): Promise<CompletedMutationResult> {
  return applyCompletedMutation(dispatch, getState, countryCode, 'remove');
}

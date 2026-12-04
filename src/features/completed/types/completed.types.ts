export interface CompletedCountriesState {
  countryCodes: string[];
  isLoading: boolean;
  isInitialized: boolean;
  pendingCodes: string[];
  loadError: string | null;
  persistenceError: string | null;
}

export interface PersistedCompletedPayload {
  version: 1;
  countryCodes: string[];
}

export interface CompletedMutationResult {
  success: boolean;
  isCompleted: boolean;
  error: string | null;
}

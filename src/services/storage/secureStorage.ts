import * as SecureStore from 'expo-secure-store';

import { SECURE_STORAGE_KEYS } from './storageKeys';

export type SecureStorageOperation = 'save' | 'get' | 'remove';

export class SecureStorageError extends Error {
  public readonly operation: SecureStorageOperation;

  constructor(operation: SecureStorageOperation, message: string) {
    super(message);
    this.name = 'SecureStorageError';
    this.operation = operation;
  }
}

/**
 * Persists the authentication access token in platform-secure storage
 * (iOS Keychain / Android Keystore). Rejects empty values and never logs tokens.
 */
export async function saveAuthToken(token: string): Promise<void> {
  if (typeof token !== 'string' || token.trim().length === 0) {
    throw new SecureStorageError(
      'save',
      'Cannot save an empty authentication token.',
    );
  }

  try {
    await SecureStore.setItemAsync(SECURE_STORAGE_KEYS.authAccessToken, token);
  } catch {
    throw new SecureStorageError(
      'save',
      'Failed to save authentication token to secure storage.',
    );
  }
}

/**
 * Retrieves the saved authentication access token from platform-secure storage.
 * Returns null if no token is stored.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync(
      SECURE_STORAGE_KEYS.authAccessToken,
    );

    if (!token || token.trim().length === 0) {
      return null;
    }

    return token;
  } catch {
    throw new SecureStorageError(
      'get',
      'Failed to retrieve authentication token from secure storage.',
    );
  }
}

/**
 * Removes the saved authentication access token from platform-secure storage.
 * Intended for logout and session cleanup flows.
 */
export async function removeAuthToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SECURE_STORAGE_KEYS.authAccessToken);
  } catch {
    throw new SecureStorageError(
      'remove',
      'Failed to remove authentication token from secure storage.',
    );
  }
}

export interface SecureTokenStorageService {
  saveAuthToken: (token: string) => Promise<void>;
  getAuthToken: () => Promise<string | null>;
  removeAuthToken: () => Promise<void>;
}

export const secureTokenStorage: SecureTokenStorageService = {
  saveAuthToken,
  getAuthToken,
  removeAuthToken,
};

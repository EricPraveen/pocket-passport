/**
 * Centralized keys for platform-secure storage (iOS Keychain / Android Keystore).
 * Expo SecureStore keys only permit alphanumeric characters, '.', '-', and '_'.
 */
export const SECURE_STORAGE_KEYS = {
  authAccessToken: 'pocket_passport.auth.access_token',
} as const;

export type SecureStorageKey =
  (typeof SECURE_STORAGE_KEYS)[keyof typeof SECURE_STORAGE_KEYS];

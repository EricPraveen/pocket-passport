import * as SecureStore from 'expo-secure-store';

import {
  SECURE_STORAGE_KEYS,
  SecureStorageError,
  getAuthToken,
  removeAuthToken,
  saveAuthToken,
  secureTokenStorage,
} from '@/services/storage';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedSecureStore = jest.mocked(SecureStore);

describe('secureTokenStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves a non-empty token to Expo SecureStore under the centralized key', async () => {
    mockedSecureStore.setItemAsync.mockResolvedValueOnce(undefined);

    await saveAuthToken('sample-session-value');

    expect(mockedSecureStore.setItemAsync).toHaveBeenCalledTimes(1);
    expect(mockedSecureStore.setItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
      'sample-session-value',
    );
  });

  it('rejects empty or whitespace-only tokens without calling SecureStore', async () => {
    await expect(saveAuthToken('')).rejects.toThrow(SecureStorageError);
    await expect(saveAuthToken('   ')).rejects.toThrow(SecureStorageError);

    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('retrieves a saved token from Expo SecureStore', async () => {
    mockedSecureStore.getItemAsync.mockResolvedValueOnce('sample-session-value');

    const token = await getAuthToken();

    expect(token).toBe('sample-session-value');
    expect(mockedSecureStore.getItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
    );
  });

  it('returns null when no token exists or stored value is blank', async () => {
    mockedSecureStore.getItemAsync.mockResolvedValueOnce(null);
    expect(await getAuthToken()).toBeNull();

    mockedSecureStore.getItemAsync.mockResolvedValueOnce('   ');
    expect(await getAuthToken()).toBeNull();
  });

  it('removes the saved token from Expo SecureStore', async () => {
    mockedSecureStore.deleteItemAsync.mockResolvedValueOnce(undefined);

    await removeAuthToken();

    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
    );
  });

  it('wraps SecureStore save errors without exposing the token value', async () => {
    const syntheticInput = 'sensitive-test-input-value';
    mockedSecureStore.setItemAsync.mockRejectedValueOnce(
      new Error('Keychain write failure'),
    );

    await expect(saveAuthToken(syntheticInput)).rejects.toMatchObject({
      name: 'SecureStorageError',
      operation: 'save',
    });

    try {
      mockedSecureStore.setItemAsync.mockRejectedValueOnce(
        new Error('Keychain write failure'),
      );
      await saveAuthToken(syntheticInput);
    } catch (error) {
      expect(error).toBeInstanceOf(SecureStorageError);
      expect((error as Error).message).not.toContain(syntheticInput);
    }
  });

  it('wraps SecureStore retrieval errors into SecureStorageError', async () => {
    mockedSecureStore.getItemAsync.mockRejectedValueOnce(
      new Error('Keychain read failure'),
    );

    await expect(getAuthToken()).rejects.toMatchObject({
      name: 'SecureStorageError',
      operation: 'get',
    });
  });

  it('wraps SecureStore removal errors into SecureStorageError', async () => {
    mockedSecureStore.deleteItemAsync.mockRejectedValueOnce(
      new Error('Keychain delete failure'),
    );

    await expect(removeAuthToken()).rejects.toMatchObject({
      name: 'SecureStorageError',
      operation: 'remove',
    });
  });

  it('exposes operations via secureTokenStorage without logging tokens', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockedSecureStore.setItemAsync.mockResolvedValueOnce(undefined);
    mockedSecureStore.getItemAsync.mockResolvedValueOnce('sample-session-value');
    mockedSecureStore.deleteItemAsync.mockResolvedValueOnce(undefined);

    await secureTokenStorage.saveAuthToken('sample-session-value');
    expect(await secureTokenStorage.getAuthToken()).toBe('sample-session-value');
    await secureTokenStorage.removeAuthToken();

    expect(logSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
    errorSpy.mockRestore();
  });
});

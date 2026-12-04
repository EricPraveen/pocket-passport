import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  COMPLETED_STORAGE_KEY,
  CompletedStorageError,
  clearCompletedCountries,
  getCompletedCountries,
  saveCompletedCountries,
} from '@/features/completed/storage/completedStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockedAsyncStorage = jest.mocked(AsyncStorage);

describe('completedStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves normalized deduplicated completed country codes under the versioned AsyncStorage key', async () => {
    mockedAsyncStorage.setItem.mockResolvedValueOnce();

    await saveCompletedCountries([' jp ', 'lk', 'JP', 'bad-code', '']);

    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      COMPLETED_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        countryCodes: ['JP', 'LK'],
      }),
    );
  });

  it('reads versioned payloads and raw arrays while filtering invalid items', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({
        version: 1,
        countryCodes: [' jp ', 'CA', 123, 'ca', 'too_long'],
      }),
    );

    await expect(getCompletedCountries()).resolves.toEqual(['JP', 'CA']);

    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify(['fr', 'de', 'FR']),
    );
    await expect(getCompletedCountries()).resolves.toEqual(['FR', 'DE']);
  });

  it('returns an empty list safely on missing, blank, corrupted, or unexpected data', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(null);
    await expect(getCompletedCountries()).resolves.toEqual([]);

    mockedAsyncStorage.getItem.mockResolvedValueOnce('   ');
    await expect(getCompletedCountries()).resolves.toEqual([]);

    mockedAsyncStorage.getItem.mockResolvedValueOnce('{broken-json');
    await expect(getCompletedCountries()).resolves.toEqual([]);

    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ wrongField: true }),
    );
    await expect(getCompletedCountries()).resolves.toEqual([]);
  });

  it('wraps AsyncStorage failures in CompletedStorageError and supports clear', async () => {
    mockedAsyncStorage.getItem.mockRejectedValueOnce(new Error('Disk full'));
    await expect(getCompletedCountries()).rejects.toThrow(
      CompletedStorageError,
    );

    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Write denied'));
    await expect(saveCompletedCountries(['JP'])).rejects.toThrow(
      CompletedStorageError,
    );

    mockedAsyncStorage.removeItem.mockResolvedValueOnce();
    await expect(clearCompletedCountries()).resolves.toBeUndefined();
    expect(mockedAsyncStorage.removeItem).toHaveBeenCalledWith(
      COMPLETED_STORAGE_KEY,
    );

    mockedAsyncStorage.removeItem.mockRejectedValueOnce(
      new Error('Delete denied'),
    );
    await expect(clearCompletedCountries()).rejects.toThrow(
      CompletedStorageError,
    );
  });
});

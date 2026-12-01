import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  FAVOURITES_STORAGE_KEY,
  FavouritesStorageError,
  clearFavourites,
  getFavourites,
  saveFavourites,
} from '@/features/favourites/storage/favouritesStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockedAsyncStorage = jest.mocked(AsyncStorage);

describe('favouritesStorage (AsyncStorage adapter)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves normalized country codes with a versioned payload under FAVOURITES_STORAGE_KEY', async () => {
    mockedAsyncStorage.setItem.mockResolvedValueOnce();

    await saveFavourites(['lk', 'LK', ' ca ']);

    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify({ version: 1, countryCodes: ['LK', 'CA'] }),
    );
  });

  it('retrieves and normalizes valid persisted favourite payloads', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ version: 1, countryCodes: ['lk', 'CA', 'lk', '123'] }),
    );

    const codes = await getFavourites();

    expect(mockedAsyncStorage.getItem).toHaveBeenCalledWith(
      FAVOURITES_STORAGE_KEY,
    );
    expect(codes).toEqual(['LK', 'CA']);
  });

  it('handles missing stored data and corrupted JSON safely without throwing', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(null);
    await expect(getFavourites()).resolves.toEqual([]);

    mockedAsyncStorage.getItem.mockResolvedValueOnce('{corrupt json');
    await expect(getFavourites()).resolves.toEqual([]);

    mockedAsyncStorage.getItem.mockResolvedValueOnce(
      JSON.stringify({ wrong: 'shape' }),
    );
    await expect(getFavourites()).resolves.toEqual([]);
  });

  it('throws typed FavouritesStorageError when AsyncStorage read fails', async () => {
    mockedAsyncStorage.getItem.mockRejectedValueOnce(new Error('Disk I/O err'));

    await expect(getFavourites()).rejects.toThrow(FavouritesStorageError);
  });

  it('throws typed FavouritesStorageError when AsyncStorage write fails', async () => {
    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Disk full'));

    await expect(saveFavourites(['LK'])).rejects.toThrow(
      FavouritesStorageError,
    );
  });

  it('clears stored favourites cleanly and surfaces clear failures', async () => {
    mockedAsyncStorage.removeItem.mockResolvedValueOnce();
    await clearFavourites();
    expect(mockedAsyncStorage.removeItem).toHaveBeenCalledWith(
      FAVOURITES_STORAGE_KEY,
    );

    mockedAsyncStorage.removeItem.mockRejectedValueOnce(new Error('Locked'));
    await expect(clearFavourites()).rejects.toThrow(FavouritesStorageError);
  });
});

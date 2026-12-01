import {
  addFavourite,
  favouritesReducer,
  initializeFavourites,
  removeFavourite,
  replaceFavourites,
  selectFavouriteCountryCodes,
  selectIsFavouriteCountry,
  setFavouritesLoadError,
  setFavouritesLoading,
} from '@/features/favourites/state/favouritesSlice';

describe('favouritesSlice', () => {
  it('returns the expected initial state', () => {
    const state = favouritesReducer(undefined, { type: '@@INIT' });

    expect(state).toEqual({
      countryCodes: [],
      isLoading: false,
      isInitialized: false,
      pendingCodes: [],
      loadError: null,
      persistenceError: null,
    });
  });

  it('adds normalized country codes without duplicates', () => {
    let state = favouritesReducer(undefined, addFavourite('lk'));
    state = favouritesReducer(state, addFavourite('LK'));
    state = favouritesReducer(state, addFavourite(' ca '));

    expect(state.countryCodes).toEqual(['LK', 'CA']);
    expect(selectFavouriteCountryCodes({ favourites: state })).toEqual([
      'LK',
      'CA',
    ]);
  });

  it('removes a matching country code while preserving remaining favourites', () => {
    let state = favouritesReducer(
      undefined,
      initializeFavourites(['LK', 'CA', 'JP']),
    );
    state = favouritesReducer(state, removeFavourite('ca'));

    expect(state.countryCodes).toEqual(['LK', 'JP']);
    expect(selectIsFavouriteCountry({ favourites: state }, 'lk')).toBe(true);
    expect(selectIsFavouriteCountry({ favourites: state }, 'CA')).toBe(false);
  });

  it('initializes, replaces, and handles empty or error loading states', () => {
    let state = favouritesReducer(undefined, setFavouritesLoading());
    expect(state.isLoading).toBe(true);

    state = favouritesReducer(state, initializeFavourites(['jp', 'JP', 'br']));
    expect(state.isLoading).toBe(false);
    expect(state.isInitialized).toBe(true);
    expect(state.countryCodes).toEqual(['JP', 'BR']);

    state = favouritesReducer(state, replaceFavourites([]));
    expect(state.countryCodes).toEqual([]);
    expect(selectIsFavouriteCountry({ favourites: state }, 'JP')).toBe(false);

    state = favouritesReducer(state, setFavouritesLoadError('Storage failed'));
    expect(state.isLoading).toBe(false);
    expect(state.isInitialized).toBe(true);
    expect(state.loadError).toBe('Storage failed');
  });
});

import {
  addCompletedCountry,
  clearCompletedPersistenceError,
  completedReducer,
  initializeCompletedCountries,
  removeCompletedCountry,
  replaceCompletedCountries,
  selectCompletedCount,
  selectCompletedCountryCodes,
  selectCompletedIsInitialized,
  selectCompletedIsLoading,
  selectCompletedLoadError,
  selectCompletedPersistenceError,
  selectIsCompletedPending,
  selectIsCountryCompleted,
  setCompletedLoadError,
  setCompletedLoading,
  setCompletedPending,
  setCompletedPersistenceError,
} from '@/features/completed/state/completedSlice';

describe('completedSlice', () => {
  it('starts uninitialized with empty codes and supports loading/init transitions', () => {
    const initial = completedReducer(undefined, { type: '@@INIT' });
    const rootInitial = { completed: initial };

    expect(selectCompletedCountryCodes(rootInitial)).toEqual([]);
    expect(selectCompletedCount(rootInitial)).toBe(0);
    expect(selectCompletedIsInitialized(rootInitial)).toBe(false);
    expect(selectCompletedIsLoading(rootInitial)).toBe(false);
    expect(selectCompletedLoadError(rootInitial)).toBeNull();

    const loading = completedReducer(initial, setCompletedLoading());
    expect(selectCompletedIsLoading({ completed: loading })).toBe(true);

    const initialized = completedReducer(
      loading,
      initializeCompletedCountries([' jp ', 'LK', 'jp', 'invalid']),
    );
    const rootInit = { completed: initialized };

    expect(selectCompletedIsInitialized(rootInit)).toBe(true);
    expect(selectCompletedIsLoading(rootInit)).toBe(false);
    expect(selectCompletedCountryCodes(rootInit)).toEqual(['JP', 'LK']);
    expect(selectCompletedCount(rootInit)).toBe(2);
    expect(selectIsCountryCompleted(rootInit, 'jp')).toBe(true);
    expect(selectIsCountryCompleted(rootInit, 'FR')).toBe(false);
  });

  it('adds completed countries without duplicates and removes them cleanly', () => {
    let state = completedReducer(undefined, initializeCompletedCountries(['LK']));

    state = completedReducer(state, addCompletedCountry(' jp '));
    state = completedReducer(state, addCompletedCountry('JP'));
    state = completedReducer(state, addCompletedCountry(''));

    expect(selectCompletedCountryCodes({ completed: state })).toEqual([
      'LK',
      'JP',
    ]);
    expect(selectCompletedCount({ completed: state })).toBe(2);

    state = completedReducer(state, removeCompletedCountry('jp'));
    expect(selectCompletedCountryCodes({ completed: state })).toEqual(['LK']);
    expect(selectIsCountryCompleted({ completed: state }, 'JP')).toBe(false);

    state = completedReducer(state, replaceCompletedCountries(['CA', 'GB']));
    expect(selectCompletedCountryCodes({ completed: state })).toEqual([
      'CA',
      'GB',
    ]);
  });

  it('tracks pending mutations, load errors, and persistence errors', () => {
    let state = completedReducer(undefined, setCompletedLoading());
    state = completedReducer(
      state,
      setCompletedLoadError('Unable to read completed countries'),
    );
    expect(selectCompletedIsInitialized({ completed: state })).toBe(true);
    expect(selectCompletedLoadError({ completed: state })).toBe(
      'Unable to read completed countries',
    );

    state = completedReducer(
      state,
      setCompletedPending({ code: 'jp', pending: true }),
    );
    expect(selectIsCompletedPending({ completed: state }, 'JP')).toBe(true);

    state = completedReducer(
      state,
      setCompletedPending({ code: 'JP', pending: false }),
    );
    expect(selectIsCompletedPending({ completed: state }, 'JP')).toBe(false);

    state = completedReducer(
      state,
      setCompletedPersistenceError('Write failed'),
    );
    expect(selectCompletedPersistenceError({ completed: state })).toBe(
      'Write failed',
    );

    state = completedReducer(state, clearCompletedPersistenceError());
    expect(selectCompletedPersistenceError({ completed: state })).toBeNull();
  });
});

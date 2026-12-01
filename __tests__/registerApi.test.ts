import { combineReducers, configureStore } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

import { registerSimulatedUser } from '@/features/auth/services/authSession';
import { authReducer } from '@/features/auth/state/authSlice';
import { baseApi } from '@/services/api/baseApi';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedSecureStore = jest.mocked(SecureStore);

function createTestStore() {
  const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
  });

  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}

function createJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
    text: async () => JSON.stringify(body),
    clone: function clone() {
      return this;
    },
  } as Response;
}

describe('registerSimulatedUser (DummyJSON POST /users/add)', () => {
  const originalFetch = globalThis.fetch;
  let activeStore: ReturnType<typeof createTestStore> | null = null;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(async () => {
    activeStore?.dispatch(baseApi.util.resetApiState());
    activeStore = null;
    globalThis.fetch = originalFetch;
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('posts to /users/add without auth headers, never caches password in Redux, and never authenticates the user', async () => {
    const store = (activeStore = createTestStore());
    const syntheticPassword = 'sample-reg-password';
    const fetchMock = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        id: 209,
        firstName: 'Ada',
        lastName: 'Lovelace',
        username: 'adalovelace',
        email: 'ada@example.com',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await registerSimulatedUser(store.dispatch, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'adalovelace',
      email: 'ada@example.com',
      password: syntheticPassword,
    });

    expect(result).toEqual({
      success: true,
      user: {
        id: 209,
        firstName: 'Ada',
        lastName: 'Lovelace',
        username: 'adalovelace',
        email: 'ada@example.com',
      },
    });

    const firstArg = fetchMock.mock.calls[0][0];
    const url = firstArg instanceof Request ? firstArg.url : String(firstArg);
    const headers =
      firstArg instanceof Request ? firstArg.headers : new Headers();
    expect(url).toBe('https://dummyjson.com/users/add');
    expect(headers.get('Authorization')).toBeNull();

    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('initializing');
    expect(store.getState().auth.user).toBeNull();
    expect(JSON.stringify(store.getState())).not.toContain(syntheticPassword);
  });

  it('returns user-friendly error when registration fails on the server', async () => {
    const store = (activeStore = createTestStore());
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse({ message: 'Bad request' }, 400),
      ) as typeof fetch;

    const result = await registerSimulatedUser(store.dispatch, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'adalovelace',
      email: 'ada@example.com',
      password: 'sample-reg-password',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('Unable to register');
    }
  });

  it('returns user-friendly network error when fetch rejects', async () => {
    const store = (activeStore = createTestStore());
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Network request failed')) as typeof fetch;

    const result = await registerSimulatedUser(store.dispatch, {
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'adalovelace',
      email: 'ada@example.com',
      password: 'sample-reg-password',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('Network error');
    }
  });
});

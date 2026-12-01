import { combineReducers, configureStore } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

import {
  loginWithCredentials,
  logoutSession,
  restoreAuthSession,
} from '@/features/auth/services/authSession';
import { authReducer } from '@/features/auth/state/authSlice';
import { baseApi } from '@/services/api/baseApi';
import { SECURE_STORAGE_KEYS } from '@/services/storage';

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

const mockUserPayload = {
  id: 1,
  username: 'testuser',
  email: 'testuser@example.com',
  firstName: 'Test',
  lastName: 'User',
  gender: 'female',
  image: 'https://example.com/avatar.png',
};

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

describe('DummyJSON auth & session lifecycle', () => {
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

  function makeStore() {
    activeStore = createTestStore();
    return activeStore;
  }

  function extractRequestDetails(call: unknown[]): {
    url: string;
    headers: Headers;
  } {
    const firstArg = call[0];
    const secondArg = call[1] as RequestInit | undefined;
    if (firstArg instanceof Request) {
      return {
        url: firstArg.url,
        headers: firstArg.headers,
      };
    }
    return {
      url: String(firstArg),
      headers: new Headers(secondArg?.headers),
    };
  }

  it('logs in successfully, saves token securely, and stores only non-sensitive user data in Redux', async () => {
    const store = makeStore();
    const syntheticToken = 'mock-jwt-access-value';
    const fetchMock = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        ...mockUserPayload,
        accessToken: syntheticToken,
        refreshToken: 'mock-refresh-value',
      }),
    );
    globalThis.fetch = fetchMock as typeof fetch;
    mockedSecureStore.setItemAsync.mockResolvedValueOnce(undefined);

    const result = await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'sample-input-value',
    });

    expect(result).toEqual({
      success: true,
      user: mockUserPayload,
    });
    expect(mockedSecureStore.setItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
      syntheticToken,
    );

    const authState = store.getState().auth;
    expect(authState.status).toBe('authenticated');
    expect(authState.user).toEqual(mockUserPayload);
    expect(authState.error).toBeNull();
    expect(JSON.stringify(store.getState())).not.toContain(syntheticToken);

    const { url, headers } = extractRequestDetails(fetchMock.mock.calls[0]);
    expect(url).toBe('https://dummyjson.com/auth/login');
    expect(headers.get('Authorization')).toBeNull();
  });

  it('handles invalid credentials without saving a token or authenticating', async () => {
    const store = makeStore();
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse({ message: 'Invalid credentials' }, 400),
      ) as typeof fetch;

    const result = await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'wrong-input-value',
    });

    expect(result.success).toBe(false);
    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.error).toBe('Invalid username or password.');
  });

  it('handles network failures during login distinctly from invalid credentials', async () => {
    const store = makeStore();
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Network request failed')) as typeof fetch;

    const result = await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'sample-input-value',
    });

    expect(result.success).toBe(false);
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.error).toContain('Network error');
  });

  it('does not authenticate the user if SecureStore fails after login', async () => {
    const store = makeStore();
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        ...mockUserPayload,
        accessToken: 'mock-jwt-access-value',
        refreshToken: 'mock-refresh-value',
      }),
    ) as typeof fetch;
    mockedSecureStore.setItemAsync.mockRejectedValueOnce(
      new Error('Keychain error'),
    );

    const result = await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'sample-input-value',
    });

    expect(result.success).toBe(false);
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.restorationErrorType).toBe('storage');
  });

  it('transitions to unauthenticated during startup restoration when no token exists', async () => {
    const store = makeStore();
    mockedSecureStore.getItemAsync.mockResolvedValueOnce(null);

    const result = await restoreAuthSession(store.dispatch);

    expect(result).toEqual({
      status: 'unauthenticated',
      reason: 'no_token',
    });
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
  });

  it('restores session when saved token is valid and attaches Bearer header to /auth/me', async () => {
    const store = makeStore();
    const savedToken = 'mock-saved-jwt-value';
    mockedSecureStore.getItemAsync.mockResolvedValue(savedToken);

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(createJsonResponse(mockUserPayload));
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await restoreAuthSession(store.dispatch);

    expect(result).toEqual({
      status: 'authenticated',
      user: mockUserPayload,
    });
    expect(store.getState().auth.status).toBe('authenticated');
    expect(store.getState().auth.user).toEqual(mockUserPayload);
    expect(JSON.stringify(store.getState())).not.toContain(savedToken);

    const { url, headers } = extractRequestDetails(fetchMock.mock.calls[0]);
    expect(url).toBe('https://dummyjson.com/auth/me');
    expect(headers.get('Authorization')).toBe(`Bearer ${savedToken}`);
    expect(headers.get('X-Requires-Auth')).toBeNull();
  });

  it('does not attach Authorization header to public endpoints even when a token is saved', async () => {
    const store = makeStore();
    mockedSecureStore.getItemAsync.mockResolvedValue('mock-saved-jwt-value');

    const publicApi = baseApi.injectEndpoints({
      endpoints: (builder) => ({
        publicPing: builder.query<unknown, void>({
          query: () => 'https://example.com/public-resource',
        }),
      }),
      overrideExisting: true,
    });

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(createJsonResponse({ ok: true }));
    globalThis.fetch = fetchMock as typeof fetch;

    await store
      .dispatch(publicApi.endpoints.publicPing.initiate(undefined, { subscribe: false }))
      .unwrap();

    const { url, headers } = extractRequestDetails(fetchMock.mock.calls[0]);
    expect(url).toBe('https://example.com/public-resource');
    expect(headers.get('Authorization')).toBeNull();
    expect(mockedSecureStore.getItemAsync).not.toHaveBeenCalled();
  });

  it('removes invalid or expired token when /auth/me returns 401', async () => {
    const store = makeStore();
    mockedSecureStore.getItemAsync.mockResolvedValue('expired-mock-value');
    mockedSecureStore.deleteItemAsync.mockResolvedValueOnce(undefined);
    globalThis.fetch = jest
      .fn()
      .mockResolvedValueOnce(
        createJsonResponse({ message: 'Invalid/Expired Token!' }, 401),
      ) as typeof fetch;

    const result = await restoreAuthSession(store.dispatch);

    expect(result).toEqual({
      status: 'unauthenticated',
      reason: 'invalid_token',
    });
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
    );
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.restorationErrorType).toBeNull();
  });

  it('preserves saved token and marks network error on temporary restoration failure', async () => {
    const store = makeStore();
    mockedSecureStore.getItemAsync.mockResolvedValue('valid-mock-value');
    globalThis.fetch = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Network request failed')) as typeof fetch;

    const result = await restoreAuthSession(store.dispatch);

    expect(result).toEqual({
      status: 'unauthenticated',
      reason: 'network_error',
    });
    expect(mockedSecureStore.deleteItemAsync).not.toHaveBeenCalled();
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.restorationErrorType).toBe('network');
    expect(store.getState().auth.error).toContain('Network unavailable');
  });

  it('clears SecureStore token and resets Redux auth state on logout', async () => {
    const store = makeStore();
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        ...mockUserPayload,
        accessToken: 'mock-jwt-access-value',
        refreshToken: 'mock-refresh-value',
      }),
    ) as typeof fetch;
    mockedSecureStore.setItemAsync.mockResolvedValueOnce(undefined);
    mockedSecureStore.deleteItemAsync.mockResolvedValueOnce(undefined);

    await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'sample-input-value',
    });
    expect(store.getState().auth.status).toBe('authenticated');

    const logoutResult = await logoutSession(store.dispatch);

    expect(logoutResult).toEqual({ success: true, error: null });
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      SECURE_STORAGE_KEYS.authAccessToken,
    );
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
  });

  it('still resets Redux auth state to unauthenticated if SecureStore fails during logout', async () => {
    const store = makeStore();
    globalThis.fetch = jest.fn().mockResolvedValueOnce(
      createJsonResponse({
        ...mockUserPayload,
        accessToken: 'mock-jwt-access-value',
        refreshToken: 'mock-refresh-value',
      }),
    ) as typeof fetch;
    mockedSecureStore.setItemAsync.mockResolvedValueOnce(undefined);
    mockedSecureStore.deleteItemAsync.mockRejectedValueOnce(
      new Error('Keychain delete error'),
    );

    await loginWithCredentials(store.dispatch, {
      username: 'testuser',
      password: 'sample-input-value',
    });

    const logoutResult = await logoutSession(store.dispatch);

    expect(logoutResult.success).toBe(false);
    expect(store.getState().auth.status).toBe('unauthenticated');
    expect(store.getState().auth.user).toBeNull();
  });
});

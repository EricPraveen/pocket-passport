import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { authApi } from '@/features/auth/api/authApi';
import {
  clearAuthError,
  setAuthInitializing,
  setAuthenticated,
  setUnauthenticated,
} from '@/features/auth/state/authSlice';
import type {
  AuthenticatedUser,
  DummyJsonLoginRequest,
  DummyJsonRegisterRequest,
  DummyJsonRegisterResponse,
} from '@/features/auth/types/auth.types';
import { baseApi } from '@/services/api/baseApi';
import {
  SecureStorageError,
  getAuthToken,
  removeAuthToken,
  saveAuthToken,
} from '@/services/storage';
import type { AppDispatch } from '@/store';

export type LoginResult =
  | { success: true; user: AuthenticatedUser }
  | { success: false; error: string };

export type RestoreSessionResult =
  | { status: 'authenticated'; user: AuthenticatedUser }
  | {
      status: 'unauthenticated';
      reason:
        | 'no_token'
        | 'invalid_token'
        | 'network_error'
        | 'storage_error'
        | 'unexpected_response';
    };

export interface LogoutResult {
  success: boolean;
  error: string | null;
}

export type RegisterResult =
  | { success: true; user: DummyJsonRegisterResponse }
  | { success: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return isRecord(error) && 'status' in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return isRecord(error) && 'message' in error && !('status' in error);
}

/**
 * Maps an API user payload into the non-sensitive `AuthenticatedUser` shape,
 * validating required fields without trusting arbitrary response payloads.
 */
export function toAuthenticatedUser(payload: unknown): AuthenticatedUser | null {
  if (!isRecord(payload)) {
    return null;
  }

  const { id, username, email, firstName, lastName, gender, image } = payload;

  if (
    typeof id !== 'number' ||
    typeof username !== 'string' ||
    username.trim().length === 0 ||
    typeof email !== 'string' ||
    typeof firstName !== 'string' ||
    typeof lastName !== 'string' ||
    typeof gender !== 'string' ||
    typeof image !== 'string'
  ) {
    return null;
  }

  return {
    id,
    username,
    email,
    firstName,
    lastName,
    gender,
    image,
  };
}

type ClassifiedErrorKind =
  | 'invalid_credentials'
  | 'invalid_token'
  | 'network'
  | 'storage'
  | 'unexpected';

interface ClassifiedAuthError {
  kind: ClassifiedErrorKind;
  message: string;
}

function classifyAuthError(
  error: unknown,
  context: 'login' | 'restore',
): ClassifiedAuthError {
  if (error instanceof SecureStorageError) {
    return {
      kind: 'storage',
      message:
        context === 'login'
          ? 'Unable to store your session securely. Please try again.'
          : 'Unable to access secure session storage.',
    };
  }

  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
      return {
        kind: 'network',
        message:
          context === 'login'
            ? 'Network error while signing in. Please check your connection and try again.'
            : 'Network unavailable while verifying your saved session. Retry or sign in again.',
      };
    }

    if (typeof error.status === 'number') {
      if (error.status >= 500) {
        return {
          kind: 'network',
          message:
            context === 'login'
              ? 'Authentication service is temporarily unavailable. Please try again.'
              : 'Authentication service is temporarily unavailable. Retry or sign in again.',
        };
      }

      if (
        context === 'login' &&
        (error.status === 400 || error.status === 401)
      ) {
        return {
          kind: 'invalid_credentials',
          message: 'Invalid username or password.',
        };
      }

      if (
        context === 'restore' &&
        (error.status === 401 || error.status === 403)
      ) {
        return {
          kind: 'invalid_token',
          message: 'Your saved session has expired. Please sign in again.',
        };
      }
    }

    return {
      kind: 'unexpected',
      message: 'Received an unexpected response from the authentication service.',
    };
  }

  if (isSerializedError(error) && typeof error.message === 'string') {
    return {
      kind: 'unexpected',
      message: 'Authentication could not be completed. Please try again.',
    };
  }

  return {
    kind: 'unexpected',
    message: 'An unexpected authentication error occurred.',
  };
}

/**
 * Authenticates via DummyJSON `POST /auth/login`, saves the returned
 * `accessToken` exclusively in SecureStore, and updates Redux auth state
 * with non-sensitive profile data only.
 */
export async function loginWithCredentials(
  dispatch: AppDispatch,
  credentials: DummyJsonLoginRequest,
): Promise<LoginResult> {
  dispatch(clearAuthError());

  let response: unknown;
  try {
    response = await dispatch(
      authApi.endpoints.login.initiate(credentials, { track: false }),
    ).unwrap();
  } catch (error) {
    const classified = classifyAuthError(error, 'login');
    dispatch(setUnauthenticated({ error: classified.message }));
    return { success: false, error: classified.message };
  }

  const user = toAuthenticatedUser(response);
  const accessToken =
    isRecord(response) && typeof response.accessToken === 'string'
      ? response.accessToken
      : '';

  if (!user || accessToken.trim().length === 0) {
    const message =
      'Received an incomplete authentication response from the server.';
    dispatch(setUnauthenticated({ error: message }));
    return { success: false, error: message };
  }

  try {
    await saveAuthToken(accessToken);
  } catch (error) {
    const classified = classifyAuthError(error, 'login');
    dispatch(
      setUnauthenticated({
        error: classified.message,
        restorationErrorType: 'storage',
      }),
    );
    return { success: false, error: classified.message };
  }

  dispatch(setAuthenticated(user));
  return { success: true, user };
}

/**
 * Restores a saved session at app startup by checking SecureStore and
 * validating the stored token via DummyJSON `GET /auth/me`.
 * Distinguishes expired/invalid tokens (401/403 -> clears token) from
 * temporary network errors (preserves token and reports network failure).
 */
export async function restoreAuthSession(
  dispatch: AppDispatch,
): Promise<RestoreSessionResult> {
  dispatch(setAuthInitializing());

  let savedToken: string | null;
  try {
    savedToken = await getAuthToken();
  } catch (error) {
    const classified = classifyAuthError(error, 'restore');
    dispatch(
      setUnauthenticated({
        error: classified.message,
        restorationErrorType: 'storage',
      }),
    );
    return { status: 'unauthenticated', reason: 'storage_error' };
  }

  if (!savedToken) {
    dispatch(setUnauthenticated());
    return { status: 'unauthenticated', reason: 'no_token' };
  }

  try {
    const meResponse = await dispatch(
      authApi.endpoints.getCurrentUser.initiate(undefined, {
        subscribe: false,
        forceRefetch: true,
      }),
    ).unwrap();

    const user = toAuthenticatedUser(meResponse);
    if (!user) {
      dispatch(
        setUnauthenticated({
          error: 'Received an unexpected user profile response.',
        }),
      );
      return { status: 'unauthenticated', reason: 'unexpected_response' };
    }

    dispatch(setAuthenticated(user));
    return { status: 'authenticated', user };
  } catch (error) {
    const classified = classifyAuthError(error, 'restore');

    if (classified.kind === 'invalid_token') {
      try {
        await removeAuthToken();
      } catch {
        // Token removal error should not leave the app stuck initializing.
      }
      dispatch(setUnauthenticated());
      return { status: 'unauthenticated', reason: 'invalid_token' };
    }

    if (classified.kind === 'network') {
      dispatch(
        setUnauthenticated({
          error: classified.message,
          restorationErrorType: 'network',
        }),
      );
      return { status: 'unauthenticated', reason: 'network_error' };
    }

    dispatch(setUnauthenticated({ error: classified.message }));
    return { status: 'unauthenticated', reason: 'unexpected_response' };
  }
}

/**
 * Logs out the user by removing the stored token from SecureStore,
 * clearing Redux auth state, and resetting cached RTK Query entries.
 */
export async function logoutSession(
  dispatch: AppDispatch,
): Promise<LogoutResult> {
  let storageError: string | null = null;

  try {
    await removeAuthToken();
  } catch {
    storageError =
      'You have been signed out, though clearing secure storage failed.';
  }

  dispatch(
    setUnauthenticated(
      storageError
        ? { error: storageError, restorationErrorType: 'storage' }
        : undefined,
    ),
  );
  dispatch(baseApi.util.resetApiState());

  return {
    success: storageError === null,
    error: storageError,
  };
}

/**
 * Submits simulated registration via DummyJSON `POST /users/add` with `track: false`
 * so registration passwords are never stored in Redux mutation state.
 * Does NOT authenticate the user or persist a session token.
 */
export async function registerSimulatedUser(
  dispatch: AppDispatch,
  payload: DummyJsonRegisterRequest,
): Promise<RegisterResult> {
  let response: unknown;
  try {
    response = await dispatch(
      authApi.endpoints.registerUser.initiate(payload, { track: false }),
    ).unwrap();
  } catch (error) {
    if (isFetchBaseQueryError(error)) {
      if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
        return {
          success: false,
          error:
            'Network error while submitting registration. Please check your connection and try again.',
        };
      }
      if (typeof error.status === 'number' && error.status >= 500) {
        return {
          success: false,
          error:
            'Registration service is temporarily unavailable. Please try again.',
        };
      }
      if (typeof error.status === 'number' && error.status >= 400) {
        return {
          success: false,
          error:
            'Unable to register with the provided details. Please review your input and try again.',
        };
      }
    }
    return {
      success: false,
      error: 'An unexpected error occurred during registration. Please try again.',
    };
  }

  if (!isRecord(response) || typeof response.id !== 'number') {
    return {
      success: false,
      error: 'Received an unexpected registration response from the server.',
    };
  }

  return {
    success: true,
    user: {
      id: response.id,
      firstName:
        typeof response.firstName === 'string' ? response.firstName : undefined,
      lastName:
        typeof response.lastName === 'string' ? response.lastName : undefined,
      username:
        typeof response.username === 'string' ? response.username : undefined,
      email: typeof response.email === 'string' ? response.email : undefined,
    },
  };
}

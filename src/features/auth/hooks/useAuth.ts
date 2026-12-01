import { useCallback, useState } from 'react';

import {
  clearAuthError,
  selectAuthError,
  selectAuthRestorationErrorType,
  selectAuthStatus,
  selectAuthUser,
  selectIsAuthenticated,
} from '@/features/auth/state/authSlice';
import {
  loginWithCredentials,
  logoutSession,
  restoreAuthSession,
  type LoginResult,
  type LogoutResult,
  type RestoreSessionResult,
} from '@/features/auth/services/authSession';
import type {
  AuthRestorationErrorType,
  AuthStatus,
  AuthenticatedUser,
  DummyJsonLoginRequest,
} from '@/features/auth/types/auth.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export interface UseAuthResult {
  user: AuthenticatedUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoggingIn: boolean;
  error: string | null;
  restorationErrorType: AuthRestorationErrorType;
  login: (credentials: DummyJsonLoginRequest) => Promise<LoginResult>;
  logout: () => Promise<LogoutResult>;
  restoreSession: () => Promise<RestoreSessionResult>;
  clearError: () => void;
}

export function useAuth(): UseAuthResult {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const status = useAppSelector(selectAuthStatus);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const error = useAppSelector(selectAuthError);
  const restorationErrorType = useAppSelector(selectAuthRestorationErrorType);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const login = useCallback(
    async (credentials: DummyJsonLoginRequest): Promise<LoginResult> => {
      setIsLoggingIn(true);
      try {
        return await loginWithCredentials(dispatch, credentials);
      } finally {
        setIsLoggingIn(false);
      }
    },
    [dispatch],
  );

  const logout = useCallback(async (): Promise<LogoutResult> => {
    return logoutSession(dispatch);
  }, [dispatch]);

  const restoreSession = useCallback(async (): Promise<RestoreSessionResult> => {
    return restoreAuthSession(dispatch);
  }, [dispatch]);

  const clearError = useCallback((): void => {
    dispatch(clearAuthError());
  }, [dispatch]);

  return {
    user,
    status,
    isAuthenticated,
    isInitializing: status === 'initializing',
    isLoggingIn,
    error,
    restorationErrorType,
    login,
    logout,
    restoreSession,
    clearError,
  };
}

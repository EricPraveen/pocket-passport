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
  registerSimulatedUser,
  restoreAuthSession,
  type LoginResult,
  type LogoutResult,
  type RegisterResult,
  type RestoreSessionResult,
} from '@/features/auth/services/authSession';
import type {
  AuthRestorationErrorType,
  AuthStatus,
  AuthenticatedUser,
  DummyJsonLoginRequest,
  DummyJsonRegisterRequest,
} from '@/features/auth/types/auth.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export interface UseAuthResult {
  user: AuthenticatedUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoggingIn: boolean;
  isRegistering: boolean;
  error: string | null;
  restorationErrorType: AuthRestorationErrorType;
  login: (credentials: DummyJsonLoginRequest) => Promise<LoginResult>;
  register: (payload: DummyJsonRegisterRequest) => Promise<RegisterResult>;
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
  const [isRegistering, setIsRegistering] = useState(false);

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

  const register = useCallback(
    async (payload: DummyJsonRegisterRequest): Promise<RegisterResult> => {
      setIsRegistering(true);
      try {
        return await registerSimulatedUser(dispatch, payload);
      } finally {
        setIsRegistering(false);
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
    isRegistering,
    error,
    restorationErrorType,
    login,
    register,
    logout,
    restoreSession,
    clearError,
  };
}

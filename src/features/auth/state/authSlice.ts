import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
  AuthRestorationErrorType,
  AuthState,
  AuthenticatedUser,
} from '@/features/auth/types/auth.types';
import type { RootState } from '@/store';

const initialState: AuthState = {
  status: 'initializing',
  user: null,
  error: null,
  restorationErrorType: null,
};

interface UnauthenticatedPayload {
  error?: string | null;
  restorationErrorType?: AuthRestorationErrorType;
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthInitializing: (state) => {
      state.status = 'initializing';
      state.error = null;
      state.restorationErrorType = null;
    },
    setAuthenticated: (state, action: PayloadAction<AuthenticatedUser>) => {
      state.status = 'authenticated';
      state.user = action.payload;
      state.error = null;
      state.restorationErrorType = null;
    },
    setUnauthenticated: (
      state,
      action: PayloadAction<UnauthenticatedPayload | undefined>,
    ) => {
      state.status = 'unauthenticated';
      state.user = null;
      state.error = action.payload?.error ?? null;
      state.restorationErrorType = action.payload?.restorationErrorType ?? null;
    },
    setAuthError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
      state.restorationErrorType = null;
    },
  },
});

export const {
  setAuthInitializing,
  setAuthenticated,
  setUnauthenticated,
  setAuthError,
  clearAuthError,
} = authSlice.actions;

export const authReducer = authSlice.reducer;

export const selectAuthState = (state: RootState): AuthState => state.auth;
export const selectAuthStatus = (state: RootState): AuthState['status'] =>
  state.auth.status;
export const selectAuthUser = (state: RootState): AuthenticatedUser | null =>
  state.auth.user;
export const selectAuthError = (state: RootState): string | null =>
  state.auth.error;
export const selectAuthRestorationErrorType = (
  state: RootState,
): AuthRestorationErrorType => state.auth.restorationErrorType;
export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth.status === 'authenticated';

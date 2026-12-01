/**
 * Request payload for DummyJSON `POST /auth/login`.
 * Verified against https://dummyjson.com/docs/auth
 */
export interface DummyJsonLoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

/**
 * Response payload from DummyJSON `POST /auth/login`.
 */
export interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

/**
 * Response payload from DummyJSON `GET /auth/me`.
 */
export interface DummyJsonMeResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}

/**
 * Non-sensitive authenticated user profile stored in Redux state.
 * Authentication tokens are intentionally excluded and kept only in SecureStore.
 */
export interface AuthenticatedUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
}

/**
 * Request payload for DummyJSON `POST /users/add` (simulated registration).
 * Verified against https://dummyjson.com/docs/users
 * Client-only fields such as `confirmPassword` must never be sent.
 */
export interface DummyJsonRegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

/**
 * Response payload from DummyJSON `POST /users/add`.
 * DummyJSON simulates user creation and returns a generated `id` alongside
 * echoed user fields without persisting the account on the server.
 */
export interface DummyJsonRegisterResponse {
  id: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
}

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated';

export type AuthRestorationErrorType = 'network' | 'storage' | null;

export interface AuthState {
  status: AuthStatus;
  user: AuthenticatedUser | null;
  error: string | null;
  restorationErrorType: AuthRestorationErrorType;
}

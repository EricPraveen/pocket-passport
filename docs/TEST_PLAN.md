# Test Plan

Minimum assignment target: **at least three meaningful automated tests** using Jest and/or Maestro, alongside zero ESLint errors and clean TypeScript compilation.

> **Current Status:** Jest (`jest-expo` + `jest`) is configured (`jest.config.js`). Unit tests for secure storage (`#6`), DummyJSON auth & session restoration (`#7`), and `RootNavigator` auth gating (`#7`) are implemented (3 suites, 23 tests). Feature tests for auth validation, Smart Search, and favourites remain pending (`#8`–`#15`).

---

## 1. Planned & Implemented Unit Tests (Jest)

### Implemented: Secure Authentication Token Storage (`__tests__/secureStorage.test.ts`)
- **Mocking Approach:** Mocks `expo-secure-store` (`setItemAsync`, `getItemAsync`, `deleteItemAsync`) via `jest.mock('expo-secure-store', ...)` so unit tests verify adapter behavior without requiring native iOS Keychain or Android Keystore access.
- **Cases Covered:** Saving a valid token under the centralized key, rejecting empty/whitespace tokens, retrieving a saved token, returning `null` when missing/blank, removing a token, wrapping save/get/remove errors into `SecureStorageError` without leaking token values, and asserting zero `console.log`/`console.error` calls.
- **Limitation:** Mocked tests verify the TypeScript adapter contract only; actual Keychain/Keystore encryption behavior requires running on a real iOS/Android device or simulator.

### Implemented: DummyJSON Auth & Session Lifecycle (`__tests__/authSession.test.ts`)
- **Mocking Approach:** Uses a real Redux Toolkit store (`baseApi` + `authReducer`) with mocked `globalThis.fetch` and mocked `expo-secure-store` (zero real credentials or live network calls).
- **Cases Covered:** Successful login + SecureStore persistence + token-free Redux state, invalid credentials (`400`), login network failure, SecureStore failure blocking authentication, missing token on startup, valid session restoration attaching `Bearer` header to `/auth/me`, public endpoints never receiving `Authorization` headers, `401` invalid token clearing SecureStore, temporary network failure preserving saved token, and logout clearing token + resetting Redux/API state even if SecureStore throws.

### Implemented: Root Navigator Auth Gating (`__tests__/rootNavigator.test.ts`)
- **Cases Covered:** Rendering `AppScreen` loading state and invoking `restoreAuthSession` when `initializing`, rendering `AuthStack` when `unauthenticated`, and rendering `MainStack` when `authenticated`.

### A. Authentication Input Validation *(Pending)*
- Rejects empty username/email/password fields with clear field-level messages.
- Rejects malformed registration fields (e.g., short password, invalid email format).
- Accepts valid login and registration inputs.

### B. Country Discovery & Details Normalization
- Safely maps valid REST Countries payloads into `CountrySummary` and `CountryDetails`.
- Handles missing optional fields (missing `capital`, `currencies`, `languages`, or `borders`) without throwing runtime errors.

### C. Favourites State & Persistence
- Adds a country code cleanly to favourites.
- Prevents duplicate entries when adding an already-favourited country.
- Removes a country code cleanly.
- Restores persisted favourites from storage adapter and handles corrupted/empty storage gracefully.

### D. Smart Search (Assigned Twist)
- Debounce hook/utility does **not** invoke search/filtering before the configured debounce interval elapses.
- Text search is case-insensitive and matches expected country names.
- Region chip filters results accurately.
- Search text and region chip combine cleanly.
- Empty result state triggers cleanly when no countries match, and reset restores the full list.

---

## 2. Planned Integration & E2E Flows (Manual / RNTL / Maestro)

- **Auth Flow:** Login failure displays error; valid login stores token in SecureStore and navigates to Home; logout clears SecureStore and returns to Login.
- **Navigation Boundary:** Tapping a country card navigates to Details with `countryCode` only, and Details fetches its own country profile.
- **Resilience:** Loading indicator, network error + retry button, and empty state behave accurately.
- **Persistence:** Favourites added on Home or Details remain present on the Favourites tab after restarting the app.

---

## 3. Quality Gates (Run After Each Feature)

Once the React Native TypeScript project is initialized (`#2`):
- `npx tsc --noEmit` (TypeScript check)
- `npm run lint` (ESLint with zero errors)
- `npm test` (Jest suite)

Record actual commands, dates, and observed results in [PROGRESS.md](PROGRESS.md).

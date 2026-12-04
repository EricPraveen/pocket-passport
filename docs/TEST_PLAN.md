# Test Plan

Minimum assignment target: **at least three meaningful automated tests** using Jest and/or Maestro, alongside zero ESLint errors and clean TypeScript compilation.

> **Current Status:** Jest (`jest-expo` + `jest`) is configured (`jest.config.js`, `jest.setup.js`, `npm test`, `npm run test:watch`, `npm run test:coverage`). All core assignment flows (`#6`–`#15`), the Dark Mode bonus (`#16`), and the additional Completed Countries tracking feature (`feat/visited-countries-tracking`) are covered across `24` Jest suites (`132` passing tests, `84.06%` statements / `84.46%` lines coverage). Real physical device/emulator E2E walkthroughs remain for final submission (`QA-02`).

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

### Implemented: Login Validation & LoginScreen (`__tests__/loginValidation.test.ts`, `__tests__/loginScreen.test.ts`)
- **Cases Covered:** Rejecting empty and whitespace-only usernames, rejecting empty passwords, preserving valid credentials without mutation, rendering `LoginScreen` inputs/buttons, clearing field errors on edit, preventing `login` when invalid, submitting valid credentials without manual Home navigation, disabling inputs/buttons and blocking duplicate submits while `isLoggingIn`, displaying invalid credential & network errors without clearing password, toggling password visibility via Feather `eye`/`eye-off`, and navigating to `Register`.

### Implemented: Registration Validation, API & RegisterScreen (`__tests__/registerValidation.test.ts`, `__tests__/registerApi.test.ts`, `__tests__/registerScreen.test.ts`)
- **Cases Covered:** Rejecting empty/whitespace first name, last name, and username; validating email format; validating password minimum length without trimming; verifying exact password confirmation match; posting to `POST https://dummyjson.com/users/add` without auth headers or storing passwords in Redux; keeping user unauthenticated after registration; preventing submission when invalid; excluding `confirmPassword` from API payloads; disabling inputs/buttons while `isRegistering`; displaying simulated-registration notice; toggling visibility on both password fields; handling API/network errors; and clearing sensitive fields when returning to `Login`.

### Implemented: Country Mappers & REST Countries v5 Endpoints (`__tests__/countryMappers.test.ts`, `__tests__/countriesApi.test.ts`)
- **Mocking Approach:** Pure unit tests for `countryMappers.ts` plus Redux Toolkit store (`baseApi` + `authReducer`) integration tests with mocked `globalThis.fetch`, mocked `expo-secure-store`, and synthetic test `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` env config.
- **Cases Covered:** Primary capital prioritization and full `CountrySummary` / `CountryDetails` mapping, safe fallbacks when optional fields are missing (e.g., Antarctica), user-safe error extraction, paginated `getAllCountries` aggregation (`limit=100`, `offset`, `meta.more`), URL-encoded `searchCountriesByName` skipping blank queries with zero network calls and mapping `404` to `[]`, `getCountriesByRegion`, `getCountryByCode` routing (`codes.alpha_2` vs `codes.alpha_3`, not-found `404`, blank-code validation), missing API key guard, `FETCH_ERROR` handling, RTK Query cache deduplication, and verifying REST Countries requests never read `SecureStore` or attach DummyJSON tokens.

### Implemented: Home Discovery List, CountryCard & List Utilities (`__tests__/countryListUtils.test.ts`, `__tests__/countryCard.test.ts`, `__tests__/homeScreen.test.ts`)
- **Mocking Approach:** Pure unit tests for `countryListUtils.ts`, direct component/element tree tests for `CountryCard`, and mocked `useGetAllCountriesQuery` / `useAuth` hook tests for `HomeScreen` (zero live API calls).
- **Cases Covered:** Non-mutating alphabetical sorting (including accented names), case-insensitive name filtering, locale population formatting and missing-field fallbacks (`Capital unavailable`, `Population unavailable`, `Region unavailable`), flag `<Image>` rendering and error/missing fallbacks (`flagEmoji` / Feather `flag`), `HomeScreen` branding/search/`FlatList` rendering, initial `AppLoader`, user-friendly `AppErrorState` with `refetch` retry (plus cached-list inline refresh error banner), zero-country and empty-search `AppEmptyState` with clear-search restoration, `RefreshControl` pull-to-refresh invoking `refetch`, and tapping a country row navigating to `CountryDetails` with only `{ countryCode: cca2 }`.

### Implemented: Country Details Screen & Utilities (`__tests__/countryDetailsUtils.test.ts`, `__tests__/countryDetailsScreen.test.ts`)
- **Mocking Approach:** Pure unit tests for `countryDetailsUtils.ts` plus mocked `useGetCountryByCodeQuery` and `Linking` tests for `CountryDetailsScreen` (zero live API calls).
- **Cases Covered:** Passing `route.params.countryCode` to `useGetCountryByCodeQuery`, rendering header/flag/official name/overview/languages/currencies/timezones/geography/maps/coat of arms, locale area (`km²`) and population formatting, multi-value lists, missing optional fields and flag/coat-of-arms `onError` fallbacks, initial `AppLoader`, differentiating `404` country-not-found from network errors, `refetch` retry and `RefreshControl` pull-to-refresh (plus inline cached-details refresh banner), external map link opening, and `navigation.goBack()`.

### Implemented: Favourites State, AsyncStorage Persistence & Screen Integration (`__tests__/favouritesSlice.test.ts`, `__tests__/favouritesStorage.test.ts`, `__tests__/favouritesIntegration.test.ts`)
- **Mocking Approach:** Pure reducer/selector tests, mocked `@react-native-async-storage/async-storage` storage tests, real Redux store synchronization tests, and mocked `useFavourites` / `useGetAllCountriesQuery` tests for `FavouriteButton` and `FavouritesScreen` (zero live API calls or native storage access).
- **Cases Covered:** Initial state, adding normalized codes without duplicates, removing codes cleanly, replacing/initializing state, reading/writing/clearing versioned AsyncStorage payloads, missing data, corrupted JSON and invalid shape handling, storage read/write `FavouritesStorageError` handling, startup restoration (`RootNavigator` triggering `loadFavouritesFromStorage`), optimistic rollback and `persistenceError` reporting on write failures, `FavouriteButton` active/inactive rendering and `stopPropagation`, `FavouritesScreen` loading/read-error/empty/saved-list/offline-fallback states, and navigation to `CountryDetails` using `cca2`.

### Implemented: Smart Search & Region Filter Chips (`__tests__/smartSearch.test.ts`, `__tests__/homeScreen.test.ts`)
- **Mocking Approach:** Jest fake-timer hook tests for `useDebounce` and `useCountriesSearch`, pure unit tests for `filterCountriesSmartSearch`, element-tree assertions for `RegionFilterChips`, and fake-timer integration tests inside `HomeScreen` (with mocked `useGetAllCountriesQuery` and `useFavourites`).
- **Cases Covered:** `useDebounce` delaying updates by 300ms and cancelling intermediate timers on rapid typing; case-insensitive and whitespace-trimmed filtering across `commonName`, `officialName`, `capital`, and `region` without mutating the source array; safe handling of missing optional fields (`capital: null`); region chip filtering (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`); combined search + region chip filtering; clearing search while retaining active region filter; empty states with `Clear search` / `Reset filters`; zero extra `useGetAllCountriesQuery` calls while searching; and preservation of `CountryCard` navigation and `FavouriteButton` behavior.

---

### Implemented: Core Application Flows Integration (`__tests__/appFlowsIntegration.test.ts`)
- **Mocking Approach:** Real Redux Toolkit store (`baseApi`, `auth`, `favourites`), real `useAuth`, `useFavourites`, `useCountriesSearch`, `RootNavigator`, and `FavouritesScreen`, paired with in-memory mocked `expo-secure-store`, `@react-native-async-storage/async-storage`, `globalThis.fetch`, Jest fake timers (`300 ms`), and Redux-backed RTK Query hook readers.
- **Cases Covered:**
  - **Flow 1 (Authentication):** Startup `initializing` → `unauthenticated` (`AuthStack`) → Login with synthetic test credentials → SecureStore persistence (token-free Redux state) → `MainStack` → `clearError` → `logout` clearing SecureStore and returning to `AuthStack`.
  - **Flow 2 (Country Discovery → Smart Search → Region Filter → Country Details):** `getAllCountries` fetch → `300 ms` debounced search + region filter chip (`Asia`) with zero extra requests → selecting `LK` → `getCountryByCode('LK')` normalized profile.
  - **Flow 3 (Persistent Favourites):** Shared toggle add/remove across `useFavourites` and AsyncStorage, no-op duplicate protection, `FavouritesErrorBanner` dismissal, simulated fresh-store app restart restoring saved favourites, populated `FavouritesScreen` card list, and `"No favourites yet"` empty state after removal.

### Implemented: Remembered Dark Mode Bonus (`__tests__/themeDarkMode.test.ts`)
- **Mocking Approach:** Mocks `@react-native-async-storage/async-storage` (including global `jest.setup.js` built-in mock), `expo-secure-store`, and `useGetAllCountriesQuery` / `useAuth` / `useFavourites` hooks on screen checks while running real `themeSlice`, `themeStorage`, `themeSession`, `useThemePreference`, `AppShell`, and `ThemeToggleButton`.
- **Cases Covered:** Defaulting to `'light'` when no preference is stored (and verifying zero `SecureStore` access), restoring `'dark'` and `'light'`, falling back to `'light'` on invalid/corrupt stored values or storage read failures without blocking startup, handling write failures cleanly, `ThemeToggleButton` UI state and `AsyncStorage` persistence on toggle, `AppShell` pre-init `null` gate + `NavigationContainer`/`StatusBar` theme wiring, consistent `lightColors`/`darkColors` across UI primitives/chips/`LoginScreen`/`HomeScreen`, and auth/favourites state remaining unchanged across theme switches.

### Implemented: Completed Countries Tracking (`__tests__/completedSlice.test.ts`, `__tests__/completedStorage.test.ts`, `__tests__/completedIntegration.test.ts`, `__tests__/countryDetailsScreen.test.ts`, `__tests__/rootNavigator.test.ts`)
- **Mocking Approach:** Mocks `@react-native-async-storage/async-storage`, `useGetAllCountriesQuery`, `useGetCountryByCodeQuery`, and `useCompletedCountries` on component/screen assertions while running real `completedSlice`, `completedStorage`, `completedSession`, `CompletedCountryAction`, `CompletedCountriesScreen`, `ConfirmDialog`, `CountryCard`, and `BottomTabNavigator`.
- **Cases Covered:** Adding/normalizing `cca2` codes without duplicates, removing codes, initialized/loading/error/pending/persistenceError selectors, versioned & raw array AsyncStorage parsing, missing/corrupt/invalid JSON safety, `CompletedStorageError` read/write/clear handling, optimistic rollback on storage write failure, simulated restart restoration while preserving Favourites unchanged, `CompletedCountryAction` transitions (`Mark as Completed` → `Already Completed` → `ConfirmDialog` removal), `CompletedCountriesScreen` list/live count/empty state/navigation/by-code `useGetCountryByCodeQuery` fallback/confirmed removal (`Cancel` vs `Remove`), `BottomTabNavigator` 3 tabs (`Home`, `Favourites`, `Completed`), `RootNavigator` startup init, and Light/Dark `ConfirmDialog` theming.

## 2. Quality Gates & Running Tests

Run checks cleanly via:
- `npm test` (run all Jest suites once)
- `npm run test:watch` (run Jest in interactive watch mode)
- `npm run test:coverage` (generate Jest coverage summary across `src/**/*.{ts,tsx}`)
- `npm run typecheck` (`tsc --noEmit`)
- `npm run lint` (`expo lint .`)

### Known Testing Limitations
- Tests mock `globalThis.fetch`, `expo-secure-store`, `@react-native-async-storage/async-storage`, and native UI handlers rather than hitting live DummyJSON / REST Countries APIs or native Keychain/AsyncStorage engines.
- Interactive touch scrolling, keyboard behavior, and full live API flows require verification on an iOS Simulator, Android Emulator, or Expo Go physical device (Issue `#17`).

Record actual commands, dates, and observed results in [PROGRESS.md](PROGRESS.md).

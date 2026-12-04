# Architecture Overview

## 1. High-Level Architecture

Pocket Passport follows a **feature-based, layered client architecture** with strict separation between UI presentation, navigation, Redux/RTK Query state management, external API definitions, and local/secure persistence adapters.

```text
+-------------------------------------------------------------------+
|                        React Native UI Layer                      |
|  Auth Screens  |  Home (Explore)  |  Country Details  | Favourites|
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                     Typed Navigation Layer                        |
|   RootNavigator (Auth vs Main) -> MainTabNavigator & Stack        |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|               Feature Hooks & State Management Layer              |
|     Redux Toolkit Store: RTK Query Cache + Feature Slices         |
+-------------------------------------------------------------------+
         |                                           |
         v                                           v
+---------------------------+       +-------------------------------+
|     External API Layer    |       |     Persistence Adapters      |
|  - DummyJSON (Auth)       |       |  - SecureStore (Auth Tokens)  |
|  - REST Countries v5      |       |  - AsyncStorage (Favs/Theme)  |
+---------------------------+       +-------------------------------+
```

## 2. Core Architectural Principles

1. **Decoupled Layers:** Screen components compose UI and call feature hooks; raw `fetch` calls and storage SDK imports never appear inside screen components.
2. **RTK Query for Remote State:** Server responses, loading flags, error states, and caching live in RTK Query (`src/services/api/baseApi.ts`, extended by `authApi.ts` and `countriesApi.ts` via `injectEndpoints`).
3. **Redux Slices for Client State:** Client-owned state (authenticated session metadata, favourite country codes, completed country codes, remembered theme preference) lives in typed Redux slices.
4. **Strict Storage Isolation:**
   - Sensitive credentials (auth token) go exclusively through `src/services/storage/secureStorage.ts` (`Expo SecureStore` → iOS Keychain / Android Keystore).
   - Non-sensitive data (favourite codes, completed codes, and Light/Dark theme mode) go through `favouritesStorage.ts`, `completedStorage.ts`, and `themeStorage.ts` (`AsyncStorage`) under separate keys.
5. **Identifier-Only Route Params:** Navigating from **Home** to **Country Details** passes only a country code (`cca3` or `cca2`); the Details screen triggers its own RTK Query detail request.
6. **Isolated Pure Logic:** Form validation, API normalization, Smart Search debouncing/filtering, and deduplicated favourites updates are written as pure functions for straightforward unit testing.

## 3. Data Flows

### Authentication & Session Restoration
1. On startup, `RootNavigator` triggers `restoreAuthSession(dispatch)` while rendering an explicit loading screen (`status === 'initializing'`).
2. `restoreAuthSession` reads `getAuthToken()` from `secureTokenStorage`:
   - If missing, `authSlice` transitions to `unauthenticated` (`AuthStack`).
   - If present, `authApi.endpoints.getCurrentUser` calls `GET https://dummyjson.com/auth/me` with `Authorization: Bearer <token>` via `baseApi` `prepareHeaders`.
   - On success, `authSlice` hydrates non-sensitive `AuthenticatedUser` fields and `RootNavigator` switches to `MainStack`.
   - On HTTP `401`/`403`, `removeAuthToken()` clears the invalid token and transitions to `unauthenticated`.
   - On temporary network error, the token stays in `SecureStore` and `restorationErrorType: 'network'` allows retrying restoration without wiping valid credentials.
3. Login calls DummyJSON `POST /auth/login` (`track: false`), persists `accessToken` via `saveAuthToken`, and sets `authenticated` only after secure storage succeeds.
4. Logout runs `removeAuthToken()`, dispatches `setUnauthenticated()`, and resets RTK Query cache (`baseApi.util.resetApiState()`).

### Country Discovery & Smart Search
1. Home subscribes to the country summary RTK Query hook.
2. User search input updates local `searchQuery` immediately for responsive typing; `useDebounce` delays the derived `debouncedQuery`.
3. A pure filter utility combines `debouncedQuery` and `selectedRegion` against the cached country list without firing API requests per keystroke.

### Country Details & Favourites
1. Tapping a card navigates to `CountryDetails` with `{ countryCode }`.
2. `CountryDetailsScreen` invokes the RTK Query `useGetCountryByCodeQuery(countryCode)` hook.
3. Toggling a favourite dispatches an action to the favourites slice, which persists the updated list of country codes via `favouritesStorage`.

## 4. State Ownership Matrix

| State | Owner | Persistence |
|---|---|---|
| Country list & detail responses | RTK Query cache | In-memory cache |
| Auth request lifecycle | RTK Query mutation / thunk | Transient |
| Auth token | `secureTokenStorage` + auth slice | Keychain / Keystore (Expo SecureStore) |
| Authenticated user summary | Auth slice | Hydrated on login/session check |
| Favourite country codes | Favourites slice + `favouritesStorage` | `AsyncStorage` |
| Completed country codes *(additional feature)* | Completed slice + `completedStorage` | `AsyncStorage` (`pocket_passport_completed_v1`) |
| Theme preference (`'light' \| 'dark'`) | Theme slice + `themeStorage` | `AsyncStorage` |
| Search text & region chip | Local screen / hook state | Transient UI state |

## 5. Design System & UI Foundation

- **Theme Tokens (`src/theme/`):** All colors, typography variants, spacing scale (including minimum `48 dp` touch target), border radii, and cross-platform shadows are centralized in `colors.ts`, `typography.ts`, `spacing.ts`, `radius.ts`, and `shadows.ts`, and exported together via `@/theme` (`ThemeProvider`, `useTheme`, and direct token exports).
- **Reusable UI Primitives (`src/components/ui/`):** Domain-agnostic primitives (`AppScreen`, `AppCard`, `AppText`, `AppButton`, `AppInput`, `AppIcon`, `AppLoader`, `AppDivider`, `AppErrorState`, `AppEmptyState`) consume `@/theme` tokens directly and enforce accessible roles, labels, and minimum touch targets.
- **Screen Consumption Rule:** Feature screens must compose `@/components/ui` primitives and `@/theme` tokens rather than duplicating raw hex colors, arbitrary spacing numbers, or inline typography definitions.

## 6. State Management & RTK Query Architecture

- **Store Organization (`src/store/`):** `src/store/index.ts` configures the single Redux store with `combineReducers` (registering `baseApi.reducer` under `baseApi.reducerPath` = `'api'`), attaches `baseApi.middleware` while preserving Redux Toolkit's default middleware, and exports `RootState`, `AppDispatch`, and `AppStore`.
- **Typed Hooks (`src/store/hooks.ts`):** Exports `useAppDispatch`, `useAppSelector`, and `useAppStore` using React Redux 9's `.withTypes<...>()` API so components never duplicate store type annotations.
- **Root Provider (`src/app/providers/ReduxProvider.tsx`):** Wraps the React Native root in `App.tsx` with `react-redux`'s `Provider`.
- **Shared Base API & Multi-Origin Extension (`src/services/api/baseApi.ts`):** Uses `createApi` with a `fetchBaseQuery({ baseUrl: '' })` wrapper and shared `tagTypes` (`Auth`, `Countries`, `CountryDetails`). Feature APIs (`authApi.ts` for DummyJSON and `countriesApi.ts` for REST Countries v5) call `baseApi.injectEndpoints(...)` with their own verified service URLs so multiple external API origins share one Redux cache without coupling unrelated base URLs.

## 7. Navigation Architecture

- **Root Navigation Gate (`src/navigation/RootNavigator.tsx`):** Switches cleanly between the startup loading state (`initializing`), unauthenticated (`AuthStack`), and authenticated (`MainStack`) flows using Redux `selectAuthStatus` (`authSlice`), triggering `restoreAuthSession(dispatch)` on mount.
- **Authentication Stack (`src/navigation/stacks/AuthStack.tsx`):** Native stack containing `Login` (`LoginScreen`) and `Register` (`RegisterScreen`).
- **Main Application Stack (`src/navigation/stacks/MainStack.tsx`):** Wraps `BottomTabNavigator` (`MainTabs`) so future modal/main-level screens can extend cleanly without restructuring tabs.
- **Bottom Tab Navigation (`src/navigation/tabs/BottomTabNavigator.tsx`):** Hosts `HomeTab` (`HomeStack`) and `FavouritesTab` (`FavouritesScreen`) using `@/theme` colors and Feather icons (`AppIcon`).
- **Home Stack (`src/navigation/stacks/HomeStack.tsx`):** Native stack containing `Home` (`HomeScreen`) and `CountryDetails` (`CountryDetailsScreen`), passing only `{ countryCode: string }` in route parameters.
- **Centralized Navigation Types (`src/navigation/types/navigation.types.ts`):** Defines `AuthStackParamList`, `HomeStackParamList`, `BottomTabParamList`, `MainStackParamList`, and composite screen prop helpers using React Navigation's `NavigatorScreenParams` and `CompositeScreenProps`.

## 8. Secure Authentication Token Storage

- **Storage Service (`src/services/storage/`):** Isolates all access token persistence behind `saveAuthToken`, `getAuthToken`, and `removeAuthToken` (`secureTokenStorage`), backed by `expo-secure-store` (iOS Keychain / Android Keystore).
- **Centralized Keys (`src/services/storage/storageKeys.ts`):** Defines `SECURE_STORAGE_KEYS.authAccessToken` (`pocket_passport.auth.access_token`) in one module to avoid scattered key literals and obey native SecureStore key character constraints.
- **Security & Error Boundary:** Rejects empty/whitespace tokens, wraps storage failures in `SecureStorageError` without exposing token values or raw credentials, and never logs tokens. Authentication modules invoke `secureTokenStorage` instead of importing `expo-secure-store` directly.
- **Strict Separation from Ordinary Persistence:** Auth tokens must never use `AsyncStorage` or `MMKV`; ordinary non-sensitive app persistence (e.g., favourites) stays strictly separate.

## 9. Login Screen & Auth Hook Integration

- **Login Screen (`src/features/auth/screens/LoginScreen.tsx`):** Composes `@/components/ui` primitives (`AppScreen`, `AppCard`, `AppInput`, `AppButton`, `AppText`, `AppIcon`, `AppDivider`) and `@/theme` tokens inside a keyboard-aware scrollable layout.
- **Form Validation (`src/features/auth/validation/loginValidation.ts`):** Pure validation helpers check required username (non-empty/non-whitespace) and non-empty password without mutating or trimming user credentials before submission.
- **Session & Navigation Coupling:** `LoginScreen` interacts solely with `useAuth()` (`login`, `isLoggingIn`, `error`, `restorationErrorType`, `restoreSession`, `clearError`) and never touches DummyJSON, Redux internals, or `SecureStore` directly. On successful login, `authSlice` transitions to `authenticated` and `RootNavigator` automatically switches to `MainStack`.

## 10. Simulated Registration Flow

- **Registration API (`src/features/auth/api/authApi.ts`):** `registerUser` extends `baseApi` via `injectEndpoints` targeting `POST https://dummyjson.com/users/add`.
- **Registration Form & Validation (`RegisterScreen.tsx`, `registerValidation.ts`):** Validates `firstName`, `lastName`, `username`, `email`, `password`, and client-only `confirmPassword` before submitting `{ firstName, lastName, username, email, password }` (never sending `confirmPassword`).
- **Submission & Navigation Behavior (`authSession.ts`, `useAuth.ts`):** `registerSimulatedUser` executes the mutation with `{ track: false }` so registration passwords are never stored in Redux state, does **not** authenticate the user or persist tokens, clears sensitive form fields on success, explains DummyJSON's simulated-registration limitation, and offers a direct action to return to `Login`.

## 11. Country Discovery API Layer (`src/features/countries/`)

- **Domain Models (`src/features/countries/types/country.types.ts`):** Separates raw REST Countries v5 response contracts (`RestCountryV5`, `RestCountriesV5Response`, `RestCountriesV5ErrorResponse`) from normalized app models (`CountrySummary`, `CountryDetails`, `CountryRegion`).
- **Defensive Normalization (`src/features/countries/utils/countryMappers.ts`):** Pure helpers (`mapRestCountryToSummary`, `mapRestCountryToDetails`, `mapRestCountriesResponseToSummaries`, `extractRestCountriesErrorMessage`) prioritize primary capitals, safely handle missing optional fields (such as Antarctica omitting capitals, currencies, languages, borders, or maps), and normalize HTTP/network errors.
- **RTK Query Endpoints (`src/features/countries/api/countriesApi.ts`):** Extends `baseApi` via `injectEndpoints` with 5-minute caching (`keepUnusedDataFor: 300`) and `Countries` / `CountryDetails` cache tags for `getAllCountries`, `searchCountriesByName`, `getCountriesByRegion`, and `getCountryByCode`. Summary endpoints project fields via `response_fields` and paginate `meta.more` (`limit=100`), while `getCountryByCode` selects `codes.alpha_2` or `codes.alpha_3` and omits `names.translations`. Requests attach `Authorization: Bearer <EXPO_PUBLIC_REST_COUNTRIES_API_KEY>` without `X-Requires-Auth`, preserving strict isolation from DummyJSON SecureStore tokens.

## 12. Home Country Discovery List (`src/features/countries/`)

- **Home Screen (`src/features/countries/screens/HomeScreen.tsx`):** Consumes `useGetAllCountriesQuery()` from `countriesApi.ts` and `useAuth()` for compact header identity/logout controls.
- **Data Flow & List Utilities (`src/features/countries/utils/countryListUtils.ts`):** Pure helpers (`sortCountriesAlphabetically`, `filterCountriesByName`, `formatPopulation`, `getCountryDisplayCapital`, `getCountryDisplayRegion`, `resolveCountryFlagImageUrl`) sort fetched countries alphabetically without mutating the RTK Query array and filter locally by common/official name with zero extra network calls per keystroke.
- **Search Entry Point (`src/features/countries/components/CountrySearchBar.tsx`):** Wraps `AppInput` with search icon, clear action, and controlled props so Issue `#14` can add debounced Smart Search and region filter chips without rewriting `HomeScreen`.
- **Country Card (`src/features/countries/components/CountryCard.tsx`):** Memoized card reusing `AppCard`, `AppText`, `AppIcon`, and `@/theme` tokens to render the country flag (`Image` with `resizeMode="contain"`, `3:2` aspect ratio, and `flagEmoji`/`flag` icon fallback on error or missing URL), `commonName`, `officialName`, `region`, `capital`, formatted `population`, pressed visual state, and screen-reader accessibility labels.
- **UI States, Pull-to-Refresh & Navigation:** Distinguishes initial `AppLoader`, full-screen `AppErrorState` (plus non-destructive inline refresh error banner when cached items exist), empty/no-match `AppEmptyState` with clear-search reset, `RefreshControl` wired to RTK Query `refetch`, and `FlatList` navigation to `CountryDetails` passing only `{ countryCode: cca2 }`.

## 13. Country Details Screen (`src/features/countries/`)

- **Navigation Boundary & Data Fetching (`src/features/countries/screens/CountryDetailsScreen.tsx`):** Reads only `{ countryCode }` from `HomeStackScreenProps<'CountryDetails'>` and calls `useGetCountryByCodeQuery(countryCode)`, relying directly on RTK Query caching without duplicating server state in Redux or local caches.
- **Formatting & Error Classification (`src/features/countries/utils/countryDetailsUtils.ts`):** Pure helpers (`formatArea`, `getCapitalsDisplay`, `getSubregionDisplay`, `getContinentsDisplay`, `formatCurrencyDisplay`, `formatCoordinatesDisplay`, `resolveCoatOfArmsImageUrl`, `resolveSafeMapUrl`, `classifyCountryDetailsError`) share `countryListUtils` display primitives and separate `404` / `countries.not_found` responses from API key or network failures.
- **Presentation Layout & Shared Components (`DetailInfoRow.tsx`, `@/components/ui`):** Organizes information into `AppCard` sections (Country Header with prominent `3:2` flag + URL-keyed fallback, Overview, Languages, Currencies, Time Zones, Geography & Maps with `Linking` external map actions, and Coat of Arms with fallback when omitted by REST Countries v5), supports `RefreshControl` via `AppScreen`, preserves cached details during background refresh failures, and integrates `navigation.goBack()`.

## 14. Persistent Favourites (`src/features/favourites/`)

- **Local Persistence Adapter (`src/features/favourites/storage/favouritesStorage.ts`):** Uses `@react-native-async-storage/async-storage` under versioned key `pocket_passport_favourites_v1` (`{ version: 1, countryCodes: string[] }`) to save, read, validate, and clear `cca2` country codes without storing full country payloads or sensitive auth credentials.
- **Redux Toolkit Slice (`src/features/favourites/state/favouritesSlice.ts`):** Registered in `src/store/index.ts` (`favourites`), storing serializable `countryCodes`, `isLoading`, `isInitialized`, `pendingCodes`, `loadError`, and `persistenceError` with duplicate-free normalized actions (`addFavourite`, `removeFavourite`, `initializeFavourites`, `replaceFavourites`) and typed selectors.
- **Startup Initialization & Rollback Synchronization (`favouritesSession.ts`, `RootNavigator.tsx`):** `RootNavigator` invokes `loadFavouritesFromStorage(dispatch)` on startup alongside `restoreAuthSession(dispatch)`. `favouritesSession.ts` coordinates Redux and `AsyncStorage`, guards in-flight duplicate writes via `pendingCodes`, rolls back optimistic Redux changes cleanly on write failure, and exposes `persistenceError` via `useFavourites` and `FavouritesErrorBanner`.
- **Shared Button & Screen Integration (`FavouriteButton.tsx`, `HomeScreen`, `CountryDetailsScreen`, `FavouritesScreen`):** `FavouriteButton` reuses `useFavourites()` across Home (`CountryCard` as an interactive non-bubbling sibling stopping propagation), Country Details (`showLabel` header toggle), and `FavouritesScreen` (matching saved codes against RTK Query `useGetAllCountriesQuery` cache while rendering saved-code fallback cards if offline, `AppLoader` before initialization, `AppErrorState` with retry on storage read failures, and `"No favourites yet"` `AppEmptyState` guiding back to `HomeTab`).

## 15. Debounced Smart Search & Filter Chips (`src/features/countries/`, `src/hooks/`)

- **Reusable Debounce Hook (`src/hooks/useDebounce.ts`):** Generic timer-based hook (`DEFAULT_DEBOUNCE_DELAY_MS = 300`) that defers propagating rapid input changes until typing pauses and cleans up timers on re-input or unmount without external dependencies.
- **Smart Search Hook & Filter Logic (`useCountriesSearch.ts`, `countryListUtils.ts`):** `useCountriesSearch(countries)` combines the 300ms debounced query (restoring immediately when cleared to `""`) with `selectedRegion` (`All | Africa | Americas | Asia | Europe | Oceania`) via pure `filterCountriesSmartSearch`, matching across `commonName`, `officialName`, `capital`, and `region` on cached RTK Query data with zero duplicate API calls.
- **Region Filter Chips & Empty State Reset (`RegionFilterChips.tsx`, `HomeScreen.tsx`):** Horizontally scrollable chips with accessible selection state (`>= 48` dp touch targets) pair cleanly with `CountrySearchBar` and tailored `AppEmptyState` actions (`Clear search`, `Show all regions`, `Reset filters`) while preserving pull-to-refresh, `FavouriteButton`, and `CountryDetails` navigation.

## 16. Remembered Light & Dark Theme Architecture (`src/theme/`, Optional Bonus)

- **Light & Dark Palettes (`src/theme/colors.ts`, `ThemeProvider.tsx`):** Defines `lightColors` and high-contrast `darkColors` exposed through `getTheme(mode)` (`lightTheme`, `darkTheme`) and `ThemeProvider` / `useTheme()`. All shared UI primitives (`src/components/ui/*`), stacks/tabs, and feature screens consume `useTheme().colors` dynamically rather than static top-level stylesheet colors.
- **Redux Theme Slice & Persistence (`themeSlice.ts`, `themeStorage.ts`, `themeSession.ts`):** Manages `mode` (`'light' | 'dark'`), `isInitialized`, `isLoading`, and `persistenceError` in Redux (`theme` slice), saving only `'light' | 'dark'` to `AsyncStorage` (`pocket_passport_theme_mode_v1`) strictly separate from `Expo SecureStore`. Missing, invalid, or failing reads default safely to Light Mode without crashing or overwriting user selection with OS theme.
- **Startup Gate & Navigation Integration (`src/app/AppShell.tsx`, `App.tsx`, `ThemeToggleButton.tsx`):** Restores persisted preference on mount before rendering `ThemeProvider`, `StatusBar`, `NavigationContainer` (`buildNavigationTheme`), and `RootNavigator` to eliminate initial theme flicker. Users switch themes anytime via `ThemeToggleButton` in the `LoginScreen` and `HomeScreen` headers without resetting auth, search, or favourites state.

## 17. Persistent Completed Countries Tracking (`src/features/completed/`, Additional Feature)

- **State & Storage Isolation (`completedSlice.ts`, `completedStorage.ts`, `completedSession.ts`):** Tracks completed country `cca2` codes in Redux (`completed` slice in `src/store/index.ts`) independently from `favourites` and `SecureStore`, persisted under key `pocket_passport_completed_v1` in `@react-native-async-storage/async-storage` with optimistic rollback on write failures and startup loading inside `RootNavigator.tsx`.
- **Country Details Integration (`CompletedCountryAction.tsx`, `CountryDetailsScreen.tsx`):** Displays `Mark as Completed` (`check-circle` icon), updates immediately to `Already Completed` while preventing duplicate entries, and supports confirmation-gated removal via `ConfirmDialog`.
- **Bottom Tab & Screen (`BottomTabNavigator.tsx`, `CompletedCountriesScreen.tsx`, `CompletedCountryByCodeCard.tsx`):** Adds the third `Completed` tab (`check-circle` icon) opening `CompletedCountriesScreen`, displays live completed counts, reuses `CountryCard` + cached `useGetAllCountriesQuery` summaries with per-code fallback via `useGetCountryByCodeQuery`, shows empty/loading/error/retry states cleanly, and gates every removal behind the Light/Dark-themed `ConfirmDialog` (`Cancel` / `Remove`) without affecting `Favourites`.

## 18. Related Documents

- Directory mapping: [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md)
- API rules and error handling: [API_INTEGRATION.md](API_INTEGRATION.md)
- Architectural decisions: [DECISIONS.md](DECISIONS.md)

# Architecture Decision Records (ADR)

This log documents key technical decisions, rationale, alternatives considered, and open decisions awaiting confirmation before or during implementation.

---

## Recorded Decisions

### D-001 – No Custom Backend in Assignment Scope
- **Status:** Accepted
- **Context:** IN3210 Assignment 2 specifies DummyJSON for authentication and a public API for item discovery.
- **Decision:** Consume DummyJSON and REST Countries directly via an isolated RTK Query API layer; persist favourites locally on-device.
- **Alternatives Considered:** Custom Spring Boot + PostgreSQL backend.
- **Consequence:** Keeps focus strictly on mobile engineering rubric criteria; cloud sync and social features remain deferred post-assignment extensions.

### D-002 – Redux Toolkit + RTK Query for State & API Management
- **Status:** Accepted (Implemented in Issue `#4`)
- **Context:** Assignment requires Redux Toolkit with RTK Query, thunks, or Redux-Saga, and an explanation of the choice in `README.md`.
- **Decision:**
  - Use **Redux Toolkit** (`@reduxjs/toolkit ^2.16.0`) and **React Redux** (`react-redux ^9.3.1`) as the centralized state container (`src/store/index.ts`), with typed `.withTypes()` hooks (`src/store/hooks.ts`) and `ReduxProvider` (`src/app/providers/ReduxProvider.tsx`).
  - Use **RTK Query** (`src/services/api/baseApi.ts`) for remote API fetching, caching, loading/error states, and tag-based invalidation (`API_TAG_TYPES`: `Auth`, `Countries`, `CountryDetails`).
  - Configure `fetchBaseQuery({ baseUrl: '' })` inside `baseApi` so future feature APIs (`DummyJSON` auth and `REST Countries` discovery/details) extend a single store via `baseApi.injectEndpoints(...)` using their own distinct service URLs.
  - Keep client-owned state (auth session metadata, favourites, optional dark mode) in focused Redux Toolkit slices rather than duplicating server responses.
- **Alternatives Considered:** Async thunks alone, Redux-Saga, or separate `createApi` instances per external service.
- **Consequence:** Eliminates manual request/cache boilerplate, keeps server state separate from client state, and avoids coupling DummyJSON and REST Countries base URLs.

### D-003 – Platform-Secure Token Storage via Expo SecureStore
- **Status:** Accepted (Implemented in Issue `#6`)
- **Context:** Assignment prohibits storing auth tokens in `AsyncStorage` or `MMKV`, which persist unencrypted plain-text values on device storage.
- **Decision:**
  - Use **Expo SecureStore** (`expo-secure-store ~58.0.3`, registered in `app.json` plugins) wrapped by `src/services/storage/secureStorage.ts` (`saveAuthToken`, `getAuthToken`, `removeAuthToken`) and `src/services/storage/storageKeys.ts` (`pocket_passport.auth.access_token`).
  - Reject empty/whitespace tokens and wrap native failures in `SecureStorageError` without logging or leaking token values.
- **Alternatives Considered:** `react-native-keychain` (requires bare workflow/custom dev builds), `AsyncStorage` / unencrypted `MMKV` (explicitly prohibited for auth tokens).
- **Platform Considerations:** Backed by Keychain Services on iOS and EncryptedSharedPreferences / Keystore on Android; not supported as native hardware-backed storage on Web, so production token storage targets iOS and Android devices.
- **Consequence:** Credentials remain encrypted at rest, isolated behind a testable service interface, and cleanly separated from future favourites storage.

### D-004 – Local Persistence for Favourites
- **Status:** Accepted (Implemented via `AsyncStorage` in Issue `#13`; see `D-008`)
- **Context:** Favourite countries are non-sensitive user data that must survive app restarts.
- **Decision:** Store persisted favourite country codes locally via `AsyncStorage` (`@react-native-async-storage/async-storage`) behind a `favouritesStorage` adapter interface.
- **Consequence:** UI and Redux slice remain decoupled from the underlying storage library.

### D-005 – Debounced Local Filtering for Smart Search
- **Status:** Accepted
- **Context:** Index `234163` assigns the **Smart Search** twist (debounced search, filter chips, clear empty state).
- **Decision:** Cache the country summary list in RTK Query and apply debounced (`~300–400 ms`) local filtering combined with region chips via a pure filter utility.
- **Alternatives Considered:** Firing a debounced REST Countries `/name/{name}` network call on every search change.
- **Consequence:** Instant offline-resilient filtering, zero redundant network requests while typing, and straightforward Jest unit testing.

---

## Implementation & Feature Decisions

### D-006 – Expo Managed Workflow, SDK Version, TypeScript & Initial Structure
- **Status:** Accepted (Issue `#2`)
- **Context:** The assignment recommends React Native CLI (as covered in lectures) and explicitly permits Expo. Local environment inspection showed macOS without full Xcode, CocoaPods, or Android SDK installed, making Expo Go / Expo managed workflow strongly advantageous for reliable cross-platform development and verification.
- **Decision:**
  - Use **Expo SDK 58** (`expo ~58.1.0`) with **React Native `0.88.1`** and **React `19.3.0`** (from Expo's `blank-typescript` template).
  - Configure strict TypeScript (`strict: true`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`) extending `expo/tsconfig.base`.
  - Configure Expo's flat ESLint config (`eslint ^9.0.0`, `eslint-config-expo ~58.0.4`).
  - Use Expo's standard `index.ts` → `App.tsx` entry point rendering a minimal safe-area-aware screen (`src/app/InitialScreen.tsx` using `react-native-safe-area-context ~5.11.1`) while preserving feature directories under `src/` for incremental issues.
- **Alternatives Considered:** Bare React Native CLI (requires local Xcode and Android Studio toolchains).
- **Consequence:** Clean, fast iteration via Expo Go and Metro bundler; feature dependencies (Redux Toolkit, React Navigation, SecureStore, AsyncStorage, Jest) will be installed incrementally in their dedicated issues.

### D-007 – REST Countries v5 Migration, Field Selection & Pagination
- **Status:** Accepted (Issue `#10`)
- **Context:** Live verification during Issue `#10` showed that legacy `https://restcountries.com/v3.1/*` endpoints now return HTTP `301` with `countries.version_deprecated`, directing clients to REST Countries **v5** (`https://api.restcountries.com/countries/v5`). The v5 API wraps payloads in `data.objects` + `meta`, requires `Authorization: Bearer <API_KEY>`, defaults to `limit=25` (capped at `100` on free plans across ~249 countries), and uses `response_fields` / `response_fields_omit` instead of `v3.1` `?fields=`.
- **Decision:**
  - Target `https://api.restcountries.com/countries/v5` (overrideable via `EXPO_PUBLIC_REST_COUNTRIES_BASE_URL`), reading the API key from local `.env` (`EXPO_PUBLIC_REST_COUNTRIES_API_KEY`) without committing any secret or touching `SecureStore`.
  - Define strict raw v5 payload types (`RestCountryV5`, `RestCountriesV5Response`) alongside normalized domain types (`CountrySummary`, `CountryDetails`) and pure defensive mappers (`src/features/countries/utils/countryMappers.ts`).
  - Use `response_fields` projection for summary/search/region endpoints, `response_fields_omit=names.translations` on `getCountryByCode` (`codes.alpha_2` / `codes.alpha_3`), and a shared `queryFn` pagination loop (`limit=100` while `meta.more === true`) in `countriesApi.ts`.
  - Pass an explicit REST Countries `Authorization` header (without `X-Requires-Auth`) so `baseApi`'s `prepareHeaders` never reads `SecureStore` or forwards DummyJSON user tokens.
- **Alternatives Considered:** Relying on deprecated `v3.1` endpoints or hardcoding a demo API key in source control.
- **Consequence:** Resilient v5 compliance, complete cached country coverage despite free-plan `limit=100` caps, compact payloads, and strict credential isolation between DummyJSON and REST Countries.

### D-008 – `AsyncStorage` & Code-Only Model for Favourites Persistence
- **Status:** Accepted (Issue `#13`)
- **Context:** Pocket Passport runs on Expo SDK 58 managed workflow (`D-006`) and needs reliable local persistence for user favourite countries across app restarts without requiring user accounts or custom backends.
- **Decision:**
  - Use **`@react-native-async-storage/async-storage`** (`2.2.0`), which integrates cleanly with Expo Go without requiring custom native dev-client builds (unlike `MMKV`).
  - Persist only normalized **`cca2` country codes** inside a compact versioned envelope (`{ version: 1, countryCodes }`) under key `pocket_passport_favourites_v1` instead of duplicating full REST Countries responses.
  - Store Redux favourites state in `favouritesSlice` (`src/features/favourites/state/favouritesSlice.ts`) and synchronize via explicit async helpers in `favouritesSession.ts` (`loadFavouritesFromStorage`, `addCountryToFavourites`, `removeCountryFromFavourites`, `toggleCountryFavourite`) rather than adding `redux-persist`.
  - Resolve country summaries via the cached RTK Query `useGetAllCountriesQuery` dataset (with an offline fallback card showing saved `cca2` codes and removal controls when country details cannot be fetched).
  - On `AsyncStorage` write failures, **roll back** the optimistic Redux state via `replaceFavourites(previousCodes)` and surface `persistenceError` to the user rather than silently diverging from persisted state.
- **Alternatives Considered:** `react-native-mmkv` (requires native dev-client setup), `redux-persist`, or storing full `CountrySummary` snapshots in AsyncStorage.
- **Consequence:** Fast Expo Go compatibility, tiny serializable storage footprint, single source of truth via Redux + RTK Query, and guaranteed rollback consistency if local storage writes fail.

### D-009 – Form Validation Approach (`Custom Pure Validation Modules`)
- **Status:** Accepted (Issues `#8` & `#9`)
- **Context:** Both external schema libraries (`react-hook-form` + `zod`) and decoupled pure validation helpers are permitted by the assignment for Login and Register validation.
- **Decision:** Use lightweight, dependency-free pure TypeScript validation functions in `src/features/auth/validation/loginValidation.ts` and `registerValidation.ts` paired with controlled screen state.
- **Alternatives Considered:** Adding `react-hook-form` and `zod` packages.
- **Consequence:** Zero extra form dependencies, direct Jest unit testability without form-wrapper boilerplate, and clean per-field error messages while keeping user passwords untouched/untrimmed.

### D-010 – Design Tokens, UI Primitives & Icon Library (`@expo/vector-icons`)
- **Status:** Accepted (Issue `#3`)
- **Context:** Pocket Passport requires centralized theme tokens, Feather icons, responsive layouts, and $\ge 48\text{ dp}$ touch targets without introducing a heavy third-party UI kit.
- **Decision:**
  - **Color Palette:** Semantic light palette anchored on travel blue (`#2563EB` / `#1D4ED8`), `#F8FAFC` background, `#FFFFFF` surfaces, `#0F172A` / `#64748B` text hierarchy, and `#16A34A` / `#D97706` / `#DC2626` semantic status colors.
  - **Typography & Spacing:** Typed `typography` variants (`largeHeading` through `caption`/`button`), 4px-based `spacing` scale (`xs`–`2xl` plus `touchTargetMin: 48`), `radius`, and cross-platform `shadows` exposed via `@/theme` (`tsconfig.json` `@/*` alias) and `ThemeProvider`.
  - **UI Primitives (`src/components/ui/`):** Small, typed primitives (`AppScreen`, `AppCard`, `AppText`, `AppButton`, `AppInput`, `AppIcon`, `AppLoader`, `AppDivider`, `AppErrorState`, `AppEmptyState`) built directly on React Native `StyleSheet` and `react-native-safe-area-context`.
  - **Icons:** `@expo/vector-icons` (`^15.0.2`) using `Feather` wrapped by `AppIcon` with strict `React.ComponentProps<typeof Feather>['name']` typing.
- **Alternatives Considered:** Installing a third-party UI library (e.g., React Native Paper / Tamagui) or standalone `react-native-vector-icons`.
- **Consequence:** Zero extra styling dependencies, full TypeScript safety for icon names, and consistent accessible touch targets across all upcoming feature screens.

### D-011 – Typed React Navigation Architecture & Identifier-Only Details Boundary
- **Status:** Accepted (Issue `#5`)
- **Context:** Pocket Passport requires separate unauthenticated and authenticated flows, bottom tabs (`Home`, `Favourites`), a `Home` → `CountryDetails` stack, and compile-time typed route parameters.
- **Decision:**
  - **React Navigation (`@react-navigation/native ^7.5.2`, `native-stack`, `bottom-tabs`, `react-native-screens`):** Selected for full TypeScript support (`NavigatorScreenParams`, `CompositeScreenProps`) and native stack/tab transitions compatible with Expo SDK 58.
  - **Separated `AuthStack` & `MainStack`:** `RootNavigator` renders `AuthStack` or `MainStack` conditionally so unauthenticated users cannot reach authenticated screens and logout cleanly resets navigation flow.
  - **Nested Navigators:** `MainStack` wraps `BottomTabNavigator`, whose `HomeTab` hosts `HomeStack` (`Home` → `CountryDetails`) while `FavouritesTab` renders `FavouritesScreen`.
  - **Identifier-Only Route Params:** `CountryDetails` accepts only `{ countryCode: string }` so the screen fetches/selects its own country data independently rather than passing stale/bloated country objects through navigation state.
  - **Temporary Flow Switch:** Uses a local React context (`DevAuthFlowProvider`) strictly for Issue `#5` flow verification, avoiding premature auth slices or storage adapters before Issues `#6`–`#7`.
- **Alternatives Considered:** Expo Router file-based routing, or passing full country objects via route params.
- **Consequence:** Compile-time validation of every `navigate()` call and route param, clean boundary for future Redux session gating, and zero premature auth/country logic.

### D-012 – DummyJSON Auth Session Architecture & Token Isolation
- **Status:** Accepted (Issue `#7`)
- **Context:** Authentication must support DummyJSON login, startup session restoration, authenticated user requests, and logout while keeping tokens strictly outside Redux state, `AsyncStorage`, `MMKV`, and logs.
- **Decision:**
  - **RTK Query `authApi` (`injectEndpoints`):** Uses `POST https://dummyjson.com/auth/login` with `{ track: false }` so raw login responses containing `accessToken`/`refreshToken` are never cached in Redux mutation state, plus `GET https://dummyjson.com/auth/me` opting into `AUTH_REQUIRED_HEADER` (`X-Requires-Auth`).
  - **Scoped `prepareHeaders`:** `baseApi` attaches `Authorization: Bearer <token>` from `Expo SecureStore` **only** when `X-Requires-Auth: 'true'` is present, guaranteeing public APIs (like REST Countries) never receive auth headers.
  - **Token-Free `authSlice`:** Stores only `status` (`initializing` | `authenticated` | `unauthenticated`), non-sensitive `AuthenticatedUser` profile fields, `error`, and `restorationErrorType`.
  - **Distinguishing Invalid Tokens vs. Network Failures:** Startup restoration clears the stored token on HTTP `401`/`403` from `/auth/me`, whereas network/5xx errors preserve the token and surface `restorationErrorType: 'network'` for retry.
- **Alternatives Considered:** Storing tokens in Redux state, or deleting saved tokens on every restoration error regardless of cause.
- **Consequence:** Zero credential exposure in Redux state or logs, clean separation between DummyJSON and public APIs, and resilient offline startup behavior.

### D-013 – Remembered Light/Dark Theme Architecture (Optional Bonus)
- **Status:** Accepted (Issue `#16`)
- **Context:** Pocket Passport requires an optional persistent Light/Dark mode toggle that restores cleanly on startup without flickering, affecting `SecureStore` credentials, or drifting into OS-driven overrides.
- **Decision:**
  - Extend `src/theme/colors.ts` and `ThemeProvider.tsx` with centralized `lightColors`/`darkColors` and `getTheme(mode)` consumed via `useTheme()` across every shared UI primitive, navigator, and screen.
  - Manage theme state in `themeSlice.ts` (`mode`, `isInitialized`, `isLoading`, `persistenceError`), persisting only `'light' | 'dark'` in `AsyncStorage` (`pocket_passport_theme_mode_v1`) via `themeStorage.ts` and `themeSession.ts` (never `SecureStore`), defaulting cleanly to `'light'` on missing, corrupted, or failed reads.
  - Gate app rendering behind `AppShell` (`src/app/AppShell.tsx`) until `selectThemeIsInitialized` is `true`, keeping `ThemeProvider`, `NavigationContainer`, and `StatusBar` synchronized to the user's saved selection without automatic system-appearance overrides.
- **Alternatives Considered:** Static `Appearance.getColorScheme()` syncing, duplicating AsyncStorage logic per screen, or building a separate full-screen Settings tab.
- **Consequence:** Zero theme flicker on cold start, clean contrast in both modes, shared `ThemeToggleButton` accessibility across Login and Home, and untouched auth/favourites state when toggling themes.

### D-014 – Persistent Completed Countries Tracking & Modal Confirmation (Additional Feature)
- **Status:** Accepted (`feat/visited-countries-tracking`, beyond original assignment scope)
- **Context:** Users wanted to track countries they have visited (`Completed`) separately from wishlist `Favourites`, navigate via a third bottom tab, resolve any uncached countries cleanly, and avoid accidental removals.
- **Decision:**
  - Create an isolated `src/features/completed/` domain slice (`completedSlice`), `AsyncStorage` persistence adapter (`completedStorage.ts` under separate key `pocket_passport_completed_v1`), session sync helpers with optimistic rollback (`completedSession.ts`), and `useCompletedCountries` hook reusing `favouritesUtils`'s `cca2` code normalization/resolution helpers.
  - Reuse `useGetAllCountriesQuery` RTK Query cache in `CompletedCountriesScreen` and fall back to existing `useGetCountryByCodeQuery` (`CompletedCountryByCodeCard`) for any completed code absent from the list cache without adding duplicate API endpoints.
  - Add a theme-reactive React Native `Modal` confirmation dialog (`src/components/ui/ConfirmDialog.tsx`) styled for Light and Dark modes instead of OS-styled `Alert.alert`, gating removal on both `CompletedCountriesScreen` and `CountryDetailsScreen`.
  - Add `CompletedTab` (`check-circle`) alongside `HomeTab` and `FavouritesTab` in `BottomTabNavigator`.
- **Alternatives Considered:** Merging `completed` flags inside `favouritesSlice`, storing full `CountrySummary` payloads in `AsyncStorage`, or using platform-native `Alert.alert`.
- **Consequence:** Complete state/storage independence between `Favourites` and `Completed`, zero duplicate network calls, consistent Light/Dark confirmation UI, and straightforward unit/component testing.

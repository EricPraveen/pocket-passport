# Progress Log

Keep entries chronological. Record only verified work, commands actually executed, and actual outcomes.

## 2026-12-05 – Genuine Mobile Screenshots Added & README Updated (`docs/add-app-screenshots`)
- Added 8 genuine Android screenshots to `assets/screenshots/` covering Login (`Login.jpeg`), Home Discovery (`Home.jpeg`), Smart Search (`Search.jpeg`), Country Details (`Detail.jpeg`), Saved Favourites (`Favourite.jpeg`), Light Mode (`Theme.jpeg`), Completed Countries (`Complete.jpeg`), and Remove Confirmation Modal (`Remove complete.jpeg`).
- Updated `README.md` with embedded screenshot showcase tables, restored & updated `assets/screenshots/README.md`, and marked screenshot & `SUB-01`/`QA-02` deliverables complete across `TASKS.md`, `docs/ASSIGNMENT_CHECKLIST.md`, and `docs/ASSIGNMENT_SUBMISSION_GUIDE.md` (leaving narrated demo video `SUB-02` pending).

## 2026-12-04 – UI Redesign (`design/pocket-passport-travel-ui`): Travel-inspired visual design system & screens
- Updated `src/theme/colors.ts`, `typography.ts`, `shadows.ts`, and `src/components/ui/` (`AppButton` adding `'accent'` golden-orange CTA, rounded `AppCard`, pill `AppInput`, warm `AppEmptyState`, `ThemeToggleButton`) with a warm cream/ivory (`#FFF4E4` / `#FFFBF4` / `#FBE8D2`), deep teal (`#315F59` / `#263A35`), and golden-orange (`#E6B36F`) Light palette alongside a complementary forest-teal Dark palette (`#101E1B` / `#172925` / `#5FA89D` / `#FFF2DF`).
- Redesigned `CountryCard`, `CountrySearchBar`, `RegionFilterChips`, `HomeScreen`, `CountryDetailsScreen` (top showcase hero banner with overlay back & favourite buttons, quick Capital/Population highlight tiles, golden-orange Google Maps / Mark as Completed CTAs), `DetailInfoRow`, `FavouriteButton`, `FavouritesScreen`, `CompletedCountriesScreen`, `BottomTabNavigator`, `LoginScreen`, and `RegisterScreen` while keeping all auth, API, Smart Search debounce, Favourites, and Completed storage logic unchanged.
- Verified in `lightTheme` and `darkTheme` automated assertions in `__tests__/themeDarkMode.test.ts`, plus `npm run typecheck`, `npm run lint`, `npx eslint __tests__/*.ts jest.setup.js`, `npm run test:coverage -- --ci --coverageReporters="text-summary"`, and `npx expo export --platform ios`.

## 2026-12-04 – Additional Feature (`feat/visited-countries-tracking`): Persistent Completed Countries tracking and bottom navigation implemented
- Implemented Redux Toolkit `completedSlice` (`src/features/completed/state/completedSlice.ts`), `AsyncStorage` persistence adapter (`completedStorage.ts` under separate key `pocket_passport_completed_v1`, never touching `SecureStore` or `favourites`), rollback-safe `completedSession.ts`, `completedUtils.ts` (reusing `favouritesUtils` code normalization/resolution helpers), and `useCompletedCountries` hook; registered `completedReducer` in `src/store/index.ts` and startup restoration in `src/navigation/RootNavigator.tsx`.
- Built reusable Light/Dark-themed `ConfirmDialog` (`Modal`) and `PersistenceErrorBanner` in `src/components/ui/`, added `actionSlot?: React.ReactNode` to `CountryCard.tsx`, and built `CompletedCountryAction` (`Mark as Completed` → `Already Completed` + confirmation-gated `Remove`) integrated into `CountryDetailsScreen.tsx`.
- Added third bottom tab `CompletedTab` (`Completed`, `Completed Countries` header, Feather `check-circle` icon) in `BottomTabNavigator.tsx` & `navigation.types.ts`, and implemented `CompletedCountriesScreen` (`CompletedCountryByCodeCard` fallback via existing `useGetCountryByCodeQuery` for uncached codes, live formatted count label, empty state guiding back to Home, loading/error/retry states, pull-to-refresh, and confirmed removal keeping Favourites untouched).
- Added 11 new tests across `__tests__/completedSlice.test.ts`, `__tests__/completedStorage.test.ts`, and `__tests__/completedIntegration.test.ts`, plus updated `__tests__/countryDetailsScreen.test.ts`, `__tests__/rootNavigator.test.ts`, and `__tests__/appFlowsIntegration.test.ts`.
- Documented Completed Countries explicitly as an **additional feature beyond the original assignment scope** in `TASKS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-014`), `docs/TEST_PLAN.md`, `docs/FOLDER_STRUCTURE.md`, and `AI_USAGE.md`.
- **Validation Results:**
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - `npm run test:coverage -- --ci --coverageReporters="text-summary"`: Passed (**24 suites, 132/132 tests**; Statements `84.06%`, Branches `66.66%`, Functions `76.51%`, Lines `84.46%`).
  - `npx expo export --platform ios`: Bundled `index.ts` (971 modules) cleanly.
  - **Limitation:** Jest tests mock `@react-native-async-storage/async-storage`, `expo-secure-store`, and RTK Query hooks; interactive mobile UI verification on a device/emulator remains part of live QA.

## 2026-12-02 – Issue #17: README, AI Usage Disclosure, and Assignment Submission Guide finalized
- Rewrote `README.md` for academic evaluation: Project Overview, Assignment Information (`IN3210` Assignment 2, Category `Travel & Countries`, Twist `Smart Search`, Deadline `13 December 2026`), separated Implemented Mandatory vs. Optional Bonus (`#16` Dark Mode) vs. Pending Submission deliverables, verified Technology Stack (`package.json`), Architecture & State-Management rationale, 5 Key Architectural Decisions, DummyJSON & REST Countries v5 API integration, step-by-step installation/setup (including `.env` `EXPO_PUBLIC_REST_COUNTRIES_API_KEY`), testing instructions, screenshot checklist placeholder (noting zero `.png` captures exist yet), deferred future work, and acknowledgements.
- Finalized `AI_USAGE.md` with transparent academic disclosure structure: Purpose, Verifiable Tools Used, Areas of AI Assistance, Developer Responsibilities, Verification Approach + `#10`–`#17` log, documented REST Countries v5 / RTK Query correction example, and Declaration of Responsible AI Use.
- Created `docs/ASSIGNMENT_SUBMISSION_GUIDE.md` covering Submission Overview, Mandatory/Bonus/Deliverable Requirement Checklists, Manual Device/Simulator QA Verification Checklist, Automated Testing & Static Validation Checklist, Documentation Checklist, Final Submission Preparation (including $\le 3$-minute narrated demo video breakdown), and honest Final Status distinguishing completed code/docs/tests from pending manual QA, screenshots, and demo recording.
- Aligned `TASKS.md` (`SETUP-03`, `SUB-01` & top summary), `docs/FOLDER_STRUCTURE.md`, `docs/DECISIONS.md` (`D-004`, `D-009`), `docs/API_INTEGRATION.md`, `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`, `docs/ASSIGNMENT_CHECKLIST.md`, and `PROJECT_CONTEXT.md` against the actual repository state.
- **Validation Results:** Verified relative documentation links, file paths, and `package.json` dependencies/scripts, alongside zero-application-code changes, `npm run typecheck`, `npm run lint`, and `npm test -- --ci`.

## 2026-12-02 – Issue #16 (Optional Assignment Bonus): Remembered Light and Dark Mode implemented
- Added complete high-contrast Light and Dark color palettes (`lightColors`, `darkColors`, `getColors`, `ThemeMode`) in `src/theme/colors.ts` and dynamic theme builder (`getTheme`, `lightTheme`, `darkTheme`) in `src/theme/ThemeProvider.tsx`.
- Created Redux Toolkit `themeSlice` (`src/theme/themeSlice.ts`, registered as `theme` in `src/store/index.ts`), `AsyncStorage` persistence adapter (`src/theme/themeStorage.ts` under separate key `pocket_passport_theme_mode_v1`, never touching `SecureStore`), `themeSession.ts` (`restoreThemePreference`, `updateThemePreference`, `toggleThemePreference`), and `useThemePreference` hook (`src/theme/useThemePreference.ts`).
- Implemented `src/app/AppShell.tsx` to restore the persisted theme preference before mounting `ThemeProvider`, `StatusBar`, `NavigationContainer` (`buildNavigationTheme`), and `RootNavigator`, defaulting safely to Light Mode on missing/invalid data or read failure without blocking indefinitely or overriding user preference with device OS theme.
- Built accessible `ThemeToggleButton` (`src/components/ui/ThemeToggleButton.tsx`) placed in `LoginScreen` and `HomeScreen` headers (`>= 48` dp target) and converted all shared UI primitives (`src/components/ui/*`), stacks/tabs (`AuthStack`, `HomeStack`, `MainStack`, `BottomTabNavigator`), `LoginScreen`, `RegisterScreen`, `HomeScreen`, `CountryCard`, `RegionFilterChips`, `CountryDetailsScreen`, `DetailInfoRow`, `FavouritesScreen`, `FavouriteButton`, and `FavouritesErrorBanner` to read live colors via `useTheme()`.
- Added `jest.setup.js` using AsyncStorage's built-in Jest mock and wrote 7 tests in `__tests__/themeDarkMode.test.ts` covering defaults, valid/invalid restores, storage failure fallback, toggle persistence, `AppShell` navigation/status bar theming, UI components in both themes, and auth/favourites state isolation.
- Updated `TASKS.md` (`BONUS-01` marked `Completed`), `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-013`), `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm run test:coverage -- --ci --coverageReporters="text-summary"`: Passed (**21 suites, 121/121 tests**; Statements `84.91%`, Branches `68.71%`, Functions `76.92%`, Lines `85.42%`).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts jest.setup.js`: Passed (0 errors, 0 warnings).
  - `npx expo export --platform ios`: Bundled `index.ts` (960 modules) cleanly.
  - **Limitation:** Jest tests mock `@react-native-async-storage/async-storage`, `expo-secure-store`, and `useGetAllCountriesQuery`; interactive visual verification across Light/Dark Mode on a real device/simulator remains for Issue `#17`.

## 2026-12-02 – Issue #15: Meaningful automated tests for core assignment flows added
- Audited test infrastructure (`jest.config.js`, `package.json`, existing 19 suites) and identified coverage gaps in `useAuth`, `useFavourites`, `authSlice` selectors, `favouritesSlice` error/pending selectors, `FavouritesErrorBanner`, and multi-step end-to-end flows across modules.
- Added `test:watch` (`jest --watch`) and `test:coverage` (`jest --coverage`) scripts in `package.json` plus `collectCoverageFrom` rules in `jest.config.js`.
- Implemented `__tests__/appFlowsIntegration.test.ts` covering Flow 1 (startup -> `RootNavigator` -> Login via `useAuth` & `SecureStore` -> `MainStack` -> Logout), Flow 2 (`getAllCountries` -> `300 ms` debounced `useCountriesSearch` + `Asia` region chip -> zero extra fetches -> `getCountryByCode('LK')`), and Flow 3 (shared favourites toggle/no-op duplicate guard/error banner dismiss -> simulated fresh-store app restart restoration -> `FavouritesScreen` list & empty state).
- Updated `docs/TEST_PLAN.md`, `TASKS.md` (`QA-01` → `Completed`; `QA-02` → automated checks passed, device walkthrough pending `#17`), `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm run test:coverage -- --ci --coverageReporters="text-summary"`: Passed (**20 suites, 114/114 tests**; Statements `83.92%`, Branches `65.52%`, Functions `73.88%`, Lines `84.5%`).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (954 modules) cleanly.
  - **Limitation:** Jest suites mock `globalThis.fetch`, `expo-secure-store`, `@react-native-async-storage/async-storage`, and RTK Query React context bindings; manual emulator/physical-device verification across all flows remains open for Issue `#17`.

## 2026-12-02 – Issue #14: Debounced Smart Search and region filter chips implemented
- Created reusable generic debounce hook `useDebounce` (`src/hooks/useDebounce.ts`, default `300 ms` delay with timer cleanup and zero extra dependencies).
- Added `SMART_SEARCH_REGIONS` (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`) and `filterCountriesSmartSearch` in `src/features/countries/utils/countryListUtils.ts` filtering cached `CountrySummary` items without mutation across `commonName`, `officialName`, `capital`, and `region` combined with the selected region chip.
- Implemented `useCountriesSearch` (`src/features/countries/hooks/useCountriesSearch.ts`) coordinating `searchQuery`, 300ms debounced query handling (with immediate restore when search is cleared), region chip state, combined empty/filter counts, `clearSearch`, and `resetFilters`.
- Built horizontally scrollable `RegionFilterChips` (`src/features/countries/components/RegionFilterChips.tsx`) with `@/theme` tokens, accessible selection state, and `>= 48` dp touch targets, updated `CountrySearchBar` accessibility hints, and integrated both cleanly into `HomeScreen` while preserving `CountryCard`, `FavouriteButton`, `CountryDetails` navigation, `RefreshControl`, loading, and error states.
- Added 4 Jest tests in `__tests__/smartSearch.test.ts` (including fake-timer debounce verification and region chip selection) and updated `__tests__/homeScreen.test.ts` for end-to-end 300ms debounced search and combined filter resets.
- Updated `TASKS.md` (`SRCH-01` & `SRCH-02` marked `Completed`), `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (19 suites, 111/111 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/smartSearch.test.ts __tests__/homeScreen.test.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (954 modules) cleanly.
  - **Limitation:** Jest tests use fake timers and mocked `useGetAllCountriesQuery`; manual touch scrolling of horizontal filter chips on a physical iOS/Android device was not executed in this environment.

## 2026-12-02 – Issue #13: Persistent country favourites with AsyncStorage implemented
- Selected `@react-native-async-storage/async-storage` (`2.2.0` via `npx expo install`) for Expo Go compatibility (`D-008`) without touching `SecureStore`.
- Implemented normalized `cca2` code helpers and country summary matcher in `src/features/favourites/utils/favouritesUtils.ts`, AsyncStorage persistence adapter (`getFavourites`, `saveFavourites`, `clearFavourites`, `FAVOURITES_STORAGE_KEY`, `FavouritesStorageError`) in `src/features/favourites/storage/favouritesStorage.ts`, and `favouritesSlice` in `src/features/favourites/state/favouritesSlice.ts` registered in `src/store/index.ts`.
- Implemented startup restoration (`loadFavouritesFromStorage` invoked in `RootNavigator.tsx`) and rollback-safe synchronization (`addCountryToFavourites`, `removeCountryFromFavourites`, `toggleCountryFavourite`) in `src/features/favourites/services/favouritesSession.ts` plus `useFavourites` hook (`src/features/favourites/hooks/useFavourites.ts`).
- Created reusable `FavouriteButton` and `FavouritesErrorBanner`, integrated them into `CountryCard` / `HomeScreen` (as an interactive non-bubbling sibling) and `CountryDetailsScreen`, and built the persistent `FavouritesScreen` (`src/features/favourites/screens/FavouritesScreen.tsx`) reusing RTK Query `useGetAllCountriesQuery` cache with loading, storage-error retry, empty state (`Explore Countries`), offline saved-code fallback rows, and `CountryDetails` navigation.
- Added 14 Jest tests across `__tests__/favouritesSlice.test.ts` (4 tests), `__tests__/favouritesStorage.test.ts` (6 tests), and `__tests__/favouritesIntegration.test.ts` (4 tests), plus updated `rootNavigator`, `countryCard`, `homeScreen`, and `countryDetailsScreen` tests.
- Updated `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-008` accepted), `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`FAV-01` & `FAV-02` marked `Completed`), `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (18 suites, 107/107 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (951 modules) cleanly.
  - **Limitation:** Jest tests mock `@react-native-async-storage/async-storage`, `useFavourites`, and `useGetAllCountriesQuery`; persistent across-restart verification on a physical device/simulator was not executed in this environment.

## 2026-12-02 – Issue #12: Country Details screen fetched by country code implemented
- Verified live REST Countries v5 payload keys (`assets`, `coordinates`, `links`) against official docs (`coatOfArms` is absent in the default v5 object schema).
- Extended `AppScreen` (`src/components/ui/AppScreen.tsx`) with optional `refreshControl` support for scrollable screens without altering existing screens.
- Extended `CountryDetails` (`country.types.ts`) and `mapRestCountryToDetails` (`countryMappers.ts`) with optional `coatOfArmsUrl` and `coordinates` extraction, plus pure detail formatters and error classification in `src/features/countries/utils/countryDetailsUtils.ts`.
- Created `DetailInfoRow` (`src/features/countries/components/DetailInfoRow.tsx`) and implemented `CountryDetailsScreen` (`src/features/countries/screens/CountryDetailsScreen.tsx`) consuming `useGetCountryByCodeQuery(route.params.countryCode)`, rendering Country Header (flag + URL-keyed fallback), Overview, Languages, Currencies, Time Zones, Geography & Maps (using `Linking` only with API-returned URLs), Coat of Arms (with fallback when unavailable), `AppLoader`, differentiated not-found (`404`) vs. network error states with retry, `RefreshControl` pull-to-refresh, and `navigation.goBack()`.
- Added 13 Jest tests across `__tests__/countryDetailsUtils.test.ts` (5 tests) and `__tests__/countryDetailsScreen.test.ts` (7 tests) plus coat-of-arms/coordinates coverage in `__tests__/countryMappers.test.ts` (1 added test).
- Updated `docs/ARCHITECTURE.md`, `docs/API_INTEGRATION.md`, `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`CTRY-03` marked `Completed`), `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (15 suites, 93/93 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (938 modules) cleanly.
  - **Limitation:** Jest tests mock `useGetCountryByCodeQuery` and `Linking`; live device scrolling and live REST Countries v5 requests require running Expo with a local `.env` API key.

## 2026-12-01 – Issue #11: Home country discovery list implemented
- Implemented pure list/display utilities in `src/features/countries/utils/countryListUtils.ts` (`sortCountriesAlphabetically`, `filterCountriesByName`, `formatPopulation`, `getCountryDisplayCapital`, `getCountryDisplayRegion`, `resolveCountryFlagImageUrl`).
- Created isolated controlled search bar component `CountrySearchBar` (`src/features/countries/components/CountrySearchBar.tsx`) built on `AppInput` (`Search countries...`, Feather `search` leading icon, `x` clear action), structured cleanly for Issue `#14` extension.
- Built memoized `CountryCard` (`src/features/countries/components/CountryCard.tsx`) reusing `AppCard`, `AppText`, `AppIcon`, and `@/theme` tokens, displaying flag `<Image>` (`resizeMode="contain"`, `3:2` aspect ratio, emoji/Feather-icon fallback on missing URL or load failure), `commonName`, `officialName`, `region`, `capital`, formatted `population`, pressed feedback, and accessibility labels.
- Implemented `HomeScreen` (`src/features/countries/screens/HomeScreen.tsx`) consuming `useGetAllCountriesQuery()`, rendering compact branding/header copy, `CountrySearchBar`, `"Discover Countries"` heading with item counts, `FlatList` with stable `cca3`/`cca2` keys, pull-to-refresh (`RefreshControl` wired to `refetch`), `AppLoader`, `AppErrorState` with retry (plus non-destructive inline refresh error banner), `AppEmptyState` with search reset, and typed navigation to `CountryDetails` passing only `{ countryCode: cca2 }`.
- Added 15 Jest tests across `__tests__/countryListUtils.test.ts` (4 tests), `__tests__/countryCard.test.ts` (3 tests), and `__tests__/homeScreen.test.ts` (8 tests).
- Updated `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`CTRY-02` marked `Completed`), `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (13 suites, 80/80 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/countryListUtils.test.ts __tests__/countryCard.test.ts __tests__/homeScreen.test.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (936 modules) cleanly.
  - **Limitation:** Jest component/unit tests mock `useGetAllCountriesQuery` and `useAuth`; live end-to-end device scroll and live REST Countries v5 rendering depend on running Expo with a local `.env` API key.

## 2026-12-01 – Issue #10: Typed REST Countries v5 discovery API endpoints implemented
- Inspected live REST Countries documentation (`https://restcountries.com/docs/countries`) and verified legacy `v3.1` deprecation (`countries.version_deprecated`) vs. REST Countries **v5** (`https://api.restcountries.com/countries/v5`).
- Configured local env support in `.env.example` (`EXPO_PUBLIC_REST_COUNTRIES_API_KEY`, optional `EXPO_PUBLIC_REST_COUNTRIES_BASE_URL`) without committing any secrets.
- Defined strict REST Countries v5 response contracts (`RestCountryV5`, `RestCountriesV5Response`, `RestCountriesV5ErrorResponse`) and normalized app domain models (`CountrySummary`, `CountryDetails`, `CountryRegion`) in `src/features/countries/types/country.types.ts`.
- Implemented defensive mappers and user-safe error extraction (`mapRestCountryToSummary`, `mapRestCountryToDetails`, `mapRestCountriesResponseToSummaries`, `extractRestCountriesErrorMessage`) in `src/features/countries/utils/countryMappers.ts`.
- Extended `baseApi` via `injectEndpoints` in `src/features/countries/api/countriesApi.ts` (`getAllCountries`, `searchCountriesByName`, `getCountriesByRegion`, `getCountryByCode`) with `response_fields` projection, `names.translations` omission on details, `meta.more` pagination (`limit=100`), 5-minute RTK Query caching, empty-query skipping, and strict token isolation from DummyJSON `SecureStore`.
- Added 13 Jest tests across `__tests__/countryMappers.test.ts` (5 tests) and `__tests__/countriesApi.test.ts` (8 tests).
- Updated `docs/API_INTEGRATION.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-007` accepted), `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`CTRY-01` marked `Completed`), `AI_USAGE.md`, and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (10 suites, 65/65 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - `npx expo export --platform ios`: Bundled `index.ts` (931 modules) cleanly.
  - **Limitation:** Jest suites mock `globalThis.fetch`, `expo-secure-store`, and `EXPO_PUBLIC_REST_COUNTRIES_API_KEY`; live end-to-end app requests depend on a developer's local `.env` API key.

## 2026-12-01 – Issue #9: Simulated DummyJSON registration implemented
- Verified live DummyJSON user-creation docs (`POST https://dummyjson.com/users/add` simulates user creation and returns a generated `id` without persisting server accounts).
- Added `DummyJsonRegisterRequest` (excluding `confirmPassword`) and `DummyJsonRegisterResponse` in `src/features/auth/types/auth.types.ts`.
- Extended `authApi` (`src/features/auth/api/authApi.ts`) with `registerUser` mutation (`POST https://dummyjson.com/users/add`) and exported `useRegisterUserMutation`.
- Added `registerSimulatedUser` in `src/features/auth/services/authSession.ts` (`track: false` so passwords are never stored in Redux, never auto-authenticating) and exposed `register` / `isRegistering` in `useAuth.ts`.
- Created pure validation module `src/features/auth/validation/registerValidation.ts` covering required names, username, email format, password length, and exact password confirmation.
- Built responsive, accessible `RegisterScreen` (`src/features/auth/screens/RegisterScreen.tsx`) with visibility toggles on both password fields, loading/error states, simulated-registration success message, clearing of sensitive fields, and navigation back to `Login`.
- Added 16 Jest tests across `__tests__/registerValidation.test.ts` (6 tests), `__tests__/registerApi.test.ts` (3 tests), and `__tests__/registerScreen.test.ts` (7 tests).
- Updated `docs/API_INTEGRATION.md`, `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`AUTH-04` marked `Completed`), and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (8 suites, 52/52 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - **Limitation:** Jest tests mock `globalThis.fetch` and `useAuth()`; live DummyJSON `/users/add` requests and physical-device keyboard interactions were not executed in this environment.

## 2026-12-01 – Issue #8: Validated Login screen implemented
- Extended `AppInput` (`src/components/ui/AppInput.tsx`) with optional `inputRef` (`React.Ref<React.ComponentRef<typeof TextInput>>`) for keyboard next-field focus.
- Created decoupled pure login validation in `src/features/auth/validation/loginValidation.ts` (`validateLoginUsername`, `validateLoginPassword`, `validateLoginForm`) without mutating credentials.
- Built responsive, keyboard-aware `LoginScreen` (`src/features/auth/screens/LoginScreen.tsx`) reusing `AppScreen`, `AppCard`, `AppInput`, `AppButton`, `AppText`, `AppIcon`, `AppDivider`, and `@/theme`.
- Integrated with `useAuth()` (`login`, `isLoggingIn`, `error`, `restorationErrorType`, `restoreSession`, `clearError`), password visibility toggle (`eye`/`eye-off`), and typed navigation to `Register`.
- Added 13 Jest tests across `__tests__/loginValidation.test.ts` (5 tests) and `__tests__/loginScreen.test.ts` (8 tests).
- Updated `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`AUTH-03` marked `Completed`), and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (5 suites, 36/36 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - **Limitation:** Unit/UI tests mock `useAuth()`; live DummyJSON login and interactive mobile keyboard testing on physical iOS/Android hardware were not executed in this environment.

## 2026-12-01 – Issue #7: DummyJSON authentication & session restoration integrated
- Verified live DummyJSON auth documentation (`POST /auth/login`, `GET /auth/me`, `accessToken`/`refreshToken` fields).
- Created typed DummyJSON and `AuthenticatedUser` / `AuthState` models in `src/features/auth/types/auth.types.ts` (zero tokens in Redux state).
- Implemented `authApi` (`src/features/auth/api/authApi.ts`) extending `baseApi` via `injectEndpoints` (`login` and `getCurrentUser`).
- Updated `baseApi.ts` `prepareHeaders` to attach `Authorization: Bearer <token>` from `secureTokenStorage` exclusively for endpoints setting `AUTH_REQUIRED_HEADER` (`X-Requires-Auth`).
- Implemented `authSlice` (`src/features/auth/state/authSlice.ts`) and registered it in `src/store/index.ts`.
- Implemented `authSession.ts` (`loginWithCredentials`, `restoreAuthSession`, `logoutSession`) and `useAuth` hook (`src/features/auth/hooks/useAuth.ts`).
- Replaced temporary `DevAuthFlowContext` in `RootNavigator.tsx` with Redux `auth.status` gating (`initializing` loader, `AuthStack`, `MainStack`) and updated `LoginScreen.tsx` / `HomeScreen.tsx`.
- Added 14 new Jest tests across `__tests__/authSession.test.ts` (11 tests) and `__tests__/rootNavigator.test.ts` (3 tests).
- Updated `docs/API_INTEGRATION.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-012`), `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, `TASKS.md` (`AUTH-02` marked `Completed`), and `README.md`.
- **Validation Results:**
  - `npm test -- --ci`: Passed (3 suites, 23/23 tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`) & `npx eslint __tests__/*.ts`: Passed (0 errors).
  - **Limitation:** Unit tests use mocked `fetch` and mocked `expo-secure-store`; live DummyJSON network login and physical-device Keychain/Keystore restoration were not executed in this environment.

## 2026-12-01 – Issue #6: Secure authentication token storage implemented
- Installed SDK 58-compatible `expo-secure-store` (`~58.0.3`, registered config plugin in `app.json`) and Jest test tooling (`jest ~30.5.2`, `jest-expo ~58.0.16`, `@types/jest 30.0.0`).
- Created centralized secure storage key definitions in `src/services/storage/storageKeys.ts` (`pocket_passport.auth.access_token`).
- Implemented `saveAuthToken`, `getAuthToken`, `removeAuthToken`, `secureTokenStorage`, and `SecureStorageError` in `src/services/storage/secureStorage.ts` and `src/services/storage/index.ts`.
- Added 9 mocked unit tests in `__tests__/secureStorage.test.ts` covering save, retrieve, missing/blank token, remove, empty-token rejection, error wrapping without token leakage, and zero console logging.
- Configured `jest.config.js` (`jest-expo` preset + `@/*` mapper) and added `"test": "jest"` in `package.json`.
- Updated `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (`D-003`), `docs/FOLDER_STRUCTURE.md`, `docs/TEST_PLAN.md`, and `TASKS.md` (`AUTH-01` marked `Completed`).
- **Validation Results:**
  - `npm test -- --ci`: Passed (1 suite, 9/9 mocked unit tests passed).
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`): Passed (0 errors).
  - **Platform Limitation:** Mocked Jest tests verify adapter logic only; native iOS Keychain / Android Keystore storage was not executed on a physical device or simulator on this host.

## 2026-12-01 – Issue #5: Typed authentication and tab navigation implemented
- Installed SDK 58-compatible React Navigation packages (`@react-navigation/native ^7.5.2`, `@react-navigation/native-stack ^7.21.1`, `@react-navigation/bottom-tabs ^7.22.0`, `react-native-screens ~4.30.1`).
- Created centralized typed navigation params and screen prop helpers in `src/navigation/types/navigation.types.ts` (`AuthStackParamList`, `HomeStackParamList`, `BottomTabParamList`, `MainStackParamList`).
- Implemented `AuthStack`, `HomeStack`, `BottomTabNavigator` (`Home` + `Favourites` with Feather icons and `@/theme` colors), `MainStack`, and `RootNavigator` (with temporary `DevAuthFlowProvider`).
- Created placeholder screens (`LoginScreen`, `RegisterScreen`, `HomeScreen`, `CountryDetailsScreen`, `FavouritesScreen`) verifying `Login` ↔ `Register`, flow switching, and `Home` → `CountryDetails` passing `{ countryCode: 'LKA' }`.
- Integrated `NavigationContainer` (with `@/theme` colors) and `RootNavigator` in `App.tsx` while preserving `ReduxProvider`.
- Updated `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/DECISIONS.md` (`D-011`), and `TASKS.md` (`NAV-01` marked `Completed`).
- **Validation Results:**
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`): Passed (0 errors).
  - `npx expo start --port 8081 --non-interactive`: Metro started and compiled iOS JS bundle (`HTTP 200`).
  - **Platform Limitation:** Interactive tapping in iOS Simulator / Android Emulator was not run locally because full Xcode and Android SDK are not installed on this host.

## 2026-12-01 – Issue #4: Redux Toolkit store and RTK Query base API configured
- Installed `@reduxjs/toolkit` (`^2.16.0`) and `react-redux` (`^9.3.1`) via `npx expo install`.
- Created shared RTK Query `baseApi` in `src/services/api/baseApi.ts` with `fetchBaseQuery({ baseUrl: '' })` wrapper and `API_TAG_TYPES` (`Auth`, `Countries`, `CountryDetails`) supporting multi-origin `injectEndpoints`.
- Configured Redux store in `src/store/index.ts` registering `baseApi.reducer` and `baseApi.middleware`, plus typed `RootState`, `AppDispatch`, and `AppStore`.
- Added React Redux `.withTypes()` hooks (`useAppDispatch`, `useAppSelector`, `useAppStore`) in `src/store/hooks.ts`.
- Created `ReduxProvider` (`src/app/providers/ReduxProvider.tsx`) and integrated it at the root in `App.tsx`.
- Added temporary `devVerificationSlice` and wired `InitialScreen.tsx` to verify `useAppSelector`, `useAppDispatch`, and RTK Query `'api'` reducer registration.
- Updated `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/DECISIONS.md` (`D-002`), and `TASKS.md` (`STATE-01`–`STATE-02` marked `Completed`).
- **Validation Results:**
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`): Passed (0 errors).
  - `npx expo start --port 8081 --non-interactive`: Metro started and compiled iOS JS bundle (`HTTP 200`).
  - **Scope Note:** No DummyJSON or REST Countries endpoints or network requests were implemented in this issue.

## 2026-12-01 – Issue #3: Shared theme tokens and reusable UI primitives
- Configured `@/*` import path alias (`./src/*`) in `tsconfig.json`.
- Installed SDK 58-compatible `@expo/vector-icons` (`^15.0.2`) for typed Feather icons.
- Created centralized theme tokens in `src/theme/` (`colors.ts`, `typography.ts`, `spacing.ts`, `radius.ts`, `shadows.ts`, `ThemeProvider.tsx`, `index.ts`).
- Built reusable UI primitives in `src/components/ui/` (`AppIcon`, `AppText`, `AppButton`, `AppCard`, `AppInput`, `AppScreen`, `AppLoader`, `AppDivider`, `AppErrorState`, `AppEmptyState`, `index.ts`) enforcing $\ge 48\text{ dp}$ touch targets and accessibility roles/labels.
- Updated `App.tsx` (with `ThemeProvider`) and `src/app/InitialScreen.tsx` to showcase the design tokens and UI primitives.
- Updated `docs/ARCHITECTURE.md`, `docs/FOLDER_STRUCTURE.md`, `docs/DECISIONS.md` (`D-010`), and `TASKS.md` (`UI-01`–`UI-03` marked `Completed`).
- **Validation Results:**
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`): Passed (0 errors).
  - `npx expo start --port 8081 --non-interactive`: Metro started (`packager-status:running`) and bundled iOS JS (`HTTP 200`, 4,405,548 bytes), confirming `@/theme`, `@/components/ui`, and Feather icons resolve cleanly.
  - **Platform Limitation:** Native iOS Simulator and Android Emulator UI runs were not executed locally because full Xcode and Android SDK are not installed on this machine.

## 2026-12-01 – Issue #2: Expo React Native TypeScript application initialized
- Finalized Expo managed workflow decision (`D-006`) in `docs/DECISIONS.md`.
- Initialized Expo SDK 58 (`expo ~58.1.0`), React Native `0.88.1`, and React `19.3.0` with `react-native-safe-area-context ~5.11.1`.
- Configured strict TypeScript (`tsconfig.json` extending `expo/tsconfig.base` with `strict`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`) and Expo ESLint flat config (`eslint.config.js` with `eslint ^9.0.0` and `eslint-config-expo ~58.0.4`).
- Created minimal safe-area-aware initial screen in `src/app/InitialScreen.tsx` wired from `App.tsx` and `index.ts`, plus `src/constants/` and `src/hooks/` folders.
- Configured npm scripts (`start`, `android`, `ios`, `web`, `lint`, `typecheck`) and updated `.gitignore`.
- **Validation Results:**
  - `npm install` & `npx expo install react-native-safe-area-context`: Passed.
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`expo lint .`): Passed (0 errors).
  - `npx expo start --port 8081 --non-interactive`: Metro started cleanly (`packager-status:running`); iOS JS bundle compiled (`HTTP 200`, 4,290,069 bytes).
  - `npm audit --audit-level=high`: Passed (0 high/critical vulnerabilities; 3 moderate transitive alerts in `@expo/fingerprint`).
  - **Platform Limitation:** Native iOS Simulator and Android Emulator UI runs were not executed locally because full Xcode and Android SDK are not installed on this host.

## 2026-12-01 – Issue #1: Project guidance and tracking documentation
- Created and aligned root guidance documents (`README.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `TASKS.md`, `AI_USAGE.md`).
- Established and aligned supporting `docs/` suite (`REQUIREMENTS.md`, `ARCHITECTURE.md`, `FOLDER_STRUCTURE.md`, `API_INTEGRATION.md`, `DECISIONS.md`, `PROGRESS.md`, `TEST_PLAN.md`, `GIT_WORKFLOW.md`, `ASSIGNMENT_CHECKLIST.md`).
- Mapped all 17 GitHub issues across 11 implementation phases in `TASKS.md`, with all implementation tasks marked `Not Started`.
- Recorded unresolved technical decisions (`D-006`–`D-009`) in `docs/DECISIONS.md`.
- **Verification:** Verified file existence, Markdown structure, internal cross-links, and documentation-only scope (`git diff`). No application source code or runtime dependencies were added.

## 2026-11-23 – Fixed failing Dependabot configuration
- Removed the npm Dependabot update entry because this scaffold currently has no root `package.json`.
- Verified `.github/dependabot.yml` contains only the applicable GitHub Actions ecosystem until the React Native project is initialized.

## 2026-11-23 – Project scaffold created & pushed to GitHub
- Created Pocket Passport planning and agent-context files.
- Recorded index mapping: `234163` → Travel & Countries + Smart Search.
- Documented assignment requirements and a feature-based target structure.
- Updated `.gitignore` for React Native/Expo, secrets, build artifacts, and OS files.
- Initialized local Git repository on `main` branch and pushed initial scaffold to `origin/main`.

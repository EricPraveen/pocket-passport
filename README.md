# Pocket Passport

**Your world, in your pocket.**

Pocket Passport is a cross-platform React Native (Expo) country discovery mobile application built for **IN3210 – Mobile Applications Development (Assignment 2)**. It enables users to sign in, browse countries from a public REST API, inspect detailed country profiles, maintain a persistent shortlist of favourite destinations across restarts, and filter countries rapidly using debounced **Smart Search** and region chips.

> **Project Status:** Core application features (`#1`–`#15`), automated test suite (`24` suites, `132` tests), remembered Light/Dark Mode optional bonus (`#16`), additional Completed Countries tracking (`feat/visited-countries-tracking`), travel-inspired UI redesign, genuine app screenshots (`assets/screenshots/`), and documentation (`#17`) are complete. **Remaining before academic submission:** recording the narrated demo video ($\le 3$ minutes) and verifying public repository visibility.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Assignment Information](#assignment-information)
3. [Implemented Features](#implemented-features)
4. [Technology Stack](#technology-stack)
5. [Architecture & Project Structure](#architecture--project-structure)
6. [State-Management Choice & Key Decisions](#state-management-choice--key-decisions)
7. [External API Integration](#external-api-integration)
8. [Installation & Setup](#installation--setup)
9. [Testing & Static Validation](#testing--static-validation)
10. [Application Screenshots & Demo Video](#application-screenshots--demo-video)
11. [Future Improvements](#future-improvements)
12. [Documentation Index](#documentation-index)
13. [License & Acknowledgements](#license--acknowledgements)

---

## Project Overview

Travellers, trip planners, students, and geography learners often want a fast, focused mobile companion to look up essential country information—flags, capitals, regions, populations, currencies, languages, time zones, and map links—and maintain a personal shortlist without heavy booking flows or account lock-in.

Pocket Passport addresses this with a clean layered React Native client architecture featuring:
- Separated authentication and authenticated discovery navigation flows.
- Platform-secure authentication token persistence paired with lightweight local favourites and theme persistence.
- Cached country discovery with local debounced filtering so searching does not spam network requests on every keystroke.

---

## Assignment Information

| Field | Detail |
|---|---|
| **Course** | IN3210 – Mobile Applications Development |
| **Assignment** | Assignment 2 – Build Your Own Discovery App |
| **Index Number** | `234163` |
| **Assigned Category** | **Travel & Countries** (last digit `3`) |
| **Assigned Twist** | **Smart Search** (second-last digit `6`) |
| **Assignment Deadline** | 13 December 2026, 11:59 PM |

---

## Implemented Features

### Mandatory Assignment Features (Implemented in Repository)

1. **Authentication & Session Management (`#6`, `#7`, `#8`, `#9`)**
   - Validated **Login** (`LoginScreen.tsx`) and **Simulated Registration** (`RegisterScreen.tsx`) with client-side field validation (`loginValidation.ts`, `registerValidation.ts`), inline errors, loading states, and password visibility toggles (`eye` / `eye-off`).
   - DummyJSON authentication (`POST /auth/login`) stores the returned `accessToken` exclusively in **Expo SecureStore** (iOS Keychain / Android EncryptedSharedPreferences/Keystore)—never in Redux state, `AsyncStorage`, or source control.
   - Startup session restoration (`GET /auth/me`) distinguishes expired/invalid tokens (`401`/`403`, clears saved token) from transient network errors (preserves saved token with a retry option).
   - Displays the authenticated user's name in the Home header and clears secure tokens, Redux auth state, and RTK Query API cache cleanly on logout.
   - Simulated registration submits validated user fields to DummyJSON `POST /users/add` without sending `confirmPassword`, without storing passwords in Redux, and clearly informs users that DummyJSON registration is simulated before navigating back to Login.
2. **Typed Navigation Architecture (`#5`)**
   - `RootNavigator` cleanly separates unauthenticated (`AuthStack`: `Login`, `Register`) and authenticated (`MainStack`) flows using Redux auth status.
   - `BottomTabNavigator` provides **Home** (`HomeTab` → `HomeStack`) and **Favourites** (`FavouritesTab`) tabs with Feather icons.
   - `HomeStack` routes from `Home` to `CountryDetails` passing only `{ countryCode: string }` in strictly typed route params (`HomeStackParamList`).
3. **Home Country Discovery (`#10`, `#11`)**
   - Fetches and caches all country summaries via RTK Query (`useGetAllCountriesQuery`), sorted alphabetically without mutating cached query arrays.
   - Renders accessible, memoized `CountryCard` items showing country flag (`3:2` image with emoji/Feather-icon fallback), common name, official name, capital, region, and formatted population.
   - Supports pull-to-refresh (`RefreshControl`) and explicit loading (`AppLoader`), error-with-retry (`AppErrorState` plus non-destructive inline refresh error banner when cached items exist), and empty (`AppEmptyState`) states.
4. **Country Details by Code (`#12`)**
   - `CountryDetailsScreen` reads only `{ countryCode }` from route params and fetches detailed country information independently via `useGetCountryByCodeQuery(countryCode)`.
   - Renders header & flag, Overview (capitals, region, subregion, continents, population, area km², UN/independence status), Languages, Currencies, Time Zones, Geography & Maps (borders, coordinates, safe external map link opening via `Linking`), and optional Coat of Arms, with safe fallbacks for missing optional fields (such as Antarctica).
   - Differentiates `404` / not-found errors from network or configuration failures and supports pull-to-refresh.
5. **Smart Search — Assigned Twist (`#14`)**
   - Reusable generic `useDebounce` hook (`300 ms` delay with timer cleanup) combined in `useCountriesSearch` with immediate restore when the search query is cleared.
   - Filters cached country summaries locally across `commonName`, `officialName`, `capital`, and `region` alongside interactive `RegionFilterChips` (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`) with $\ge 48\text{ dp}$ touch targets—avoiding per-keystroke API calls.
   - Displays tailored `AppEmptyState` reset actions (`Clear search`, `Show all regions`, `Reset filters`) when no countries match.
6. **Persistent Favourites (`#13`)**
   - `FavouriteButton` toggles saved status from Home cards (as a non-bubbling accessible sibling), Country Details header, and `FavouritesScreen`.
   - Synchronized Redux state (`favouritesSlice`) and local `@react-native-async-storage/async-storage` persistence (`pocket_passport_favourites_v1`) store normalized `cca2` country codes without duplicates and roll back optimistic updates cleanly if local writes fail.
   - Dedicated **Favourites** tab restores saved codes on app launch and supports an offline saved-code fallback row when country details cannot be fetched.
7. **Theme System, Accessibility & Automated Tests (`#3`, `#15`)**
   - Centralized typography, 4px spacing scale (with `touchTargetMin: 48`), border radii, shadows, and Feather icons wrapped via `AppIcon`.
   - `24` Jest suites (`132` passing automated tests), strict TypeScript (`tsc --noEmit`), and zero-error ESLint (`expo lint .`).

### Optional Bonus Feature (Implemented in Repository)

- **Remembered Light & Dark Mode (`#16`):**
  - Full Light and high-contrast Dark palettes (`lightColors`, `darkColors`) managed in Redux (`themeSlice`), persisted as `'light' | 'dark'` in `AsyncStorage` (`pocket_passport_theme_mode_v1`, strictly separate from `SecureStore`), restored before rendering navigation inside `AppShell` to prevent startup theme flicker, and switchable anytime via `ThemeToggleButton` on `LoginScreen` and `HomeScreen`.

### Additional Features *(Beyond Original Assignment Scope)*

- **Completed Countries / Visited Countries Tracking (`feat/visited-countries-tracking`):**
  - **Mark as Completed on Country Details (`CompletedCountryAction`):** Displays a `Mark as Completed` button (`check-circle` icon), immediately updates to `Already Completed` while preventing duplicates, and preserves a confirmation-gated `Remove` option.
  - **Dedicated `Completed` Bottom Tab & `CompletedCountriesScreen`:** Third tab (`check-circle` icon) displaying live completed counts (`N Countries Completed`), country cards resolved from the RTK Query cache (or falling back to `useGetCountryByCodeQuery` when uncached), empty/loading/error states, and a Light/Dark-themed confirmation modal (`ConfirmDialog`) before removal.
  - **Isolated `AsyncStorage` + Redux State (`completedSlice`, `pocket_passport_completed_v1`):** Restored on startup inside `RootNavigator` independently from `Favourites` and `Expo SecureStore` (completing or removing a country never alters its Favourites status).

### Pending Pre-Submission Deliverables

- Narrated walkthrough & demonstration video ($\le 3$ minutes, `SUB-02`).
- Confirm GitHub repository visibility is set to **Public** before the submission deadline.

> **Scope Boundary:** No custom backend server (e.g., Spring Boot or PostgreSQL), cloud sync, or social features exist in this project.

---

## Technology Stack

Verified directly against [`package.json`](package.json) and repository source files:

| Layer | Technology | Version / Notes |
|---|---|---|
| Framework | **React Native** & **Expo** | `react-native 0.88.1`, `expo ~58.1.0`, `react 19.3.0`, `expo-status-bar ~58.0.5` |
| Language | **TypeScript** | `typescript ~6.0.3` (`strict: true`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`) |
| State & API Caching | **Redux Toolkit** & **React Redux** (with **RTK Query**) | `@reduxjs/toolkit ^2.16.0`, `react-redux ^9.3.1` |
| Navigation | **React Navigation** | `@react-navigation/native ^7.5.2`, `native-stack ^7.21.1`, `bottom-tabs ^7.22.0`, `react-native-screens ~4.30.1`, `react-native-safe-area-context ~5.11.1` |
| Secure Storage | **Expo SecureStore** | `expo-secure-store ~58.0.3` (Keychain / Keystore for auth access tokens) |
| Local Persistence | **AsyncStorage** | `@react-native-async-storage/async-storage 2.2.0` (favourites `cca2` codes & theme preference) |
| Icons | **Feather Icons** (`@expo/vector-icons`) | `@expo/vector-icons ^15.0.2` via `AppIcon` |
| Testing & Linting | **Jest**, **`jest-expo`**, **ESLint** | `jest ~30.5.2`, `jest-expo ~58.0.16`, `@types/jest 30.0.0`, `eslint ^9.0.0`, `eslint-config-expo ~58.0.4` |
| External APIs | **DummyJSON** & **REST Countries v5** | Public auth/users simulation + REST Countries v5 discovery/detail endpoints |

---

## Architecture & Project Structure

Pocket Passport follows a **feature-based layered client architecture** separating presentation, typed navigation, Redux Toolkit/RTK Query state management, external API adapters, and device storage adapters.

- **UI Screens & Shared Primitives:** Feature screens compose shared, theme-reactive UI primitives in `src/components/ui/` and never import `expo-secure-store`, `@react-native-async-storage/async-storage`, or raw `fetch`.
- **Feature Isolation:** Domain code is grouped under `src/features/auth`, `src/features/countries`, and `src/features/favourites`.
- **Single Root Startup Flow:** [App.tsx](App.tsx) wraps `ReduxProvider` → [AppShell.tsx](src/app/AppShell.tsx) (which restores saved Light/Dark mode before mounting `ThemeProvider`, `StatusBar`, and `NavigationContainer`) → [RootNavigator.tsx](src/navigation/RootNavigator.tsx) (which triggers auth session restoration and favourites loading before routing to `AuthStack` or `MainStack`).

### Actual Repository Structure

```text
pocket-passport/
├── .github/workflows/                 # CI Pipeline & Security/Secret Scanning workflows
├── __tests__/                         # 21 Jest unit, component & integration suites (121 tests)
├── assets/
│   ├── screenshots/                   # Genuine captured app screenshots (.jpeg)
│   └── ...                            # Expo app icon, adaptive icon layers, splash & favicon
├── docs/                              # Architecture, API, ADR decisions, test plan & submission guide
│   ├── ASSIGNMENT_CHECKLIST.md
│   ├── ASSIGNMENT_SUBMISSION_GUIDE.md
│   └── ...
├── src/
│   ├── app/
│   │   ├── providers/ReduxProvider.tsx
│   │   ├── AppShell.tsx               # Startup theme gate + themed NavigationContainer
│   │   └── InitialScreen.tsx          # Early setup verification screen retained in repo
│   ├── components/ui/                 # AppButton, AppCard, AppDivider, AppEmptyState, AppErrorState,
│   │                                  # AppIcon, AppInput, AppLoader, AppScreen, AppText, ConfirmDialog,
│   │                                  # PersistenceErrorBanner, ThemeToggleButton
│   ├── features/
│   │   ├── auth/                      # authApi, useAuth, LoginScreen, RegisterScreen, authSession, authSlice, validation
│   │   ├── completed/                 # CompletedCountriesScreen, CompletedCountryAction, RemoveCompletedButton,
│   │   │                              # CompletedCountryByCodeCard, useCompletedCountries, completedSession, completedSlice,
│   │   │                              # completedStorage, completedUtils
│   │   ├── countries/                 # countriesApi, CountryCard, CountrySearchBar, RegionFilterChips,
│   │   │                              # DetailInfoRow, useCountriesSearch, HomeScreen, CountryDetailsScreen, mappers/utils
│   │   └── favourites/                # FavouriteButton, FavouritesErrorBanner, useFavourites, FavouritesScreen,
│   │                                  # favouritesSession, favouritesSlice, favouritesStorage, favouritesUtils
│   ├── hooks/
│   │   └── useDebounce.ts             # Generic 300ms debounce hook for Smart Search
│   ├── navigation/
│   │   ├── RootNavigator.tsx          # initializing -> AuthStack | MainStack gate
│   │   ├── stacks/                    # AuthStack, HomeStack, MainStack
│   │   ├── tabs/BottomTabNavigator.tsx
│   │   └── types/navigation.types.ts
│   ├── services/
│   │   ├── api/baseApi.ts             # Shared RTK Query baseApi with scoped X-Requires-Auth header handling
│   │   └── storage/                   # Expo SecureStore token adapter & key constants
│   ├── store/
│   │   ├── index.ts                   # Root store: baseApi, auth, favourites, theme, devVerification
│   │   └── hooks.ts                   # Typed useAppDispatch, useAppSelector, useAppStore
│   └── theme/                         # colors (light/dark), typography, spacing, radius, shadows,
│                                      # ThemeProvider, themeSlice, themeStorage, themeSession, useThemePreference
├── .env.example                       # Template for EXPO_PUBLIC_REST_COUNTRIES_API_KEY
├── AI_USAGE.md                        # Responsible AI usage disclosure
├── App.tsx                            # Root app entry component
├── app.json                           # Expo SDK 58 config & expo-secure-store plugin
├── eslint.config.js                   # Expo flat ESLint configuration
├── jest.config.js                     # jest-expo test & coverage config
├── jest.setup.js                      # AsyncStorage Jest mock bootstrap
├── package.json                       # Scripts & verified dependencies
└── tsconfig.json                      # Strict TypeScript config & @/* path alias
```

*(Placeholder `.gitkeep` files remain in unused scaffold directories `src/api/`, `src/constants/`, `src/types/`, `src/utils/`, `src/features/auth/components/`, `assets/fonts/`, and `assets/images/`.)*

---

## State-Management Choice & Key Decisions

### Why Redux Toolkit + RTK Query

Pocket Passport separates **server state** from **client-owned application state**:
- **RTK Query (`baseApi` + `injectEndpoints`):** Manages DummyJSON authentication requests (`authApi`) and REST Countries v5 discovery/detail queries (`countriesApi`), providing built-in loading/fetching/error states, deduplication, and 5-minute caching (`keepUnusedDataFor: 300`) without manually writing fetch-lifecycle reducers or thunks.
- **Redux Slices:** Hold strictly serializable, non-sensitive client state (`authSlice` status & user profile without tokens, `favouritesSlice` saved `cca2` codes & rollback state, and `themeSlice` `'light' | 'dark'` preference).
- **Local Hook State:** Transient Smart Search input text and active region chip selection stay inside `useCountriesSearch`, preventing unnecessary global store writes while typing.

### Key Architectural Decisions

1. **Multi-Origin `baseApi` with Scoped Token Injection ([`DECISIONS.md` `D-002`, `D-012`](docs/DECISIONS.md)):** `baseApi` configures `fetchBaseQuery({ baseUrl: '' })` so `authApi` (DummyJSON) and `countriesApi` (REST Countries v5) share one RTK Query store/cache while only requests opting into `X-Requires-Auth: 'true'` receive the DummyJSON Bearer token read from `Expo SecureStore`. Public or separate-origin REST Countries calls never touch DummyJSON credentials.
2. **Expo SecureStore Strictly Isolated from AsyncStorage ([`DECISIONS.md` `D-003`, `D-008`](docs/DECISIONS.md)):** Auth access tokens go exclusively through `secureStorage.ts` (`expo-secure-store`, backed by iOS Keychain / Android Keystore) and are persisted using `{ track: false }` on login so raw tokens never enter Redux state. Non-sensitive favourites (`cca2` codes only) and `'light' | 'dark'` theme mode use `AsyncStorage` (compatible with Expo Go without custom dev builds) with optimistic rollback if a favourites write fails.
3. **REST Countries v5 Migration & Field-Projected Pagination ([`DECISIONS.md` `D-007`](docs/DECISIONS.md)):** Live endpoint checks showed legacy `v3.1` endpoints return HTTP `301` (`countries.version_deprecated`). `countriesApi.ts` targets REST Countries **v5** (`https://api.restcountries.com/countries/v5`), requests compact `response_fields` on lists, omits `names.translations` on details, and pages `meta.more` (`limit=100`) inside a shared `queryFn`.
4. **Debounced Client-Side Smart Search & Identifier-Only Details Boundary ([`DECISIONS.md` `D-005`, `D-011`](docs/DECISIONS.md)):** `useCountriesSearch` debounces search queries by `300 ms` (with immediate clear restoration) over the already-cached `getAllCountries` dataset alongside `RegionFilterChips`—making zero extra network calls per keystroke. Selecting a card passes only `{ countryCode }` to `CountryDetailsScreen`, which loads fresh or cached details independently.
5. **Pre-Mount Theme Restoration (`AppShell`) ([`DECISIONS.md` `D-013`](docs/DECISIONS.md)):** `AppShell` hydrates `themeSlice` from `AsyncStorage` before rendering `ThemeProvider` and `NavigationContainer`, avoiding initial Light-to-Dark flash and defaulting safely to `'light'` on missing or corrupted data.

---

## External API Integration

No custom backend is used or required for this project. All server data comes from two external APIs:

1. **DummyJSON (`https://dummyjson.com/docs/auth` · `https://dummyjson.com/docs/users`)**
   - `POST https://dummyjson.com/auth/login` authenticates users and returns user profile fields + `accessToken` (saved only to `SecureStore`).
   - `GET https://dummyjson.com/auth/me` validates restored sessions using the saved Bearer token.
   - `POST https://dummyjson.com/users/add` handles simulated registration. **Important:** DummyJSON simulates account creation and returns a mock generated user ID without persisting a real login account on its server; users must sign in with valid DummyJSON credentials.
2. **REST Countries v5 (`https://restcountries.com/` · `https://restcountries.com/docs/countries`)**
   - Supplies compact country summaries (`getAllCountries`, `searchCountriesByName`, `getCountriesByRegion`) and code-based detail profiles (`getCountryByCode` via `codes.alpha_2` / `codes.alpha_3`) from `https://api.restcountries.com/countries/v5`.
   - Requires a REST Countries v5 Bearer API key supplied locally via `.env` (`EXPO_PUBLIC_REST_COUNTRIES_API_KEY`). Missing optional fields (such as missing capitals or coats of arms) are normalized safely in `countryMappers.ts`.

See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for detailed request/response contracts and error classification.

---

## Installation & Setup

### Prerequisites

- **Node.js** v20 LTS or newer (verified on Node.js `v26.8.1` and `npm 11.19.0`)
- **Expo Go** app on a physical iOS or Android device, **or** local Android Studio Emulator / Xcode iOS Simulator
- A local REST Countries v5 API key (for live country discovery requests)

### Step-by-Step Setup

1. **Clone the repository and enter the project directory:**
   ```bash
   git clone https://github.com/EricPraveen/pocket-passport.git
   cd pocket-passport
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your REST Countries v5 key (no other secrets or DummyJSON keys are placed in `.env`):
   ```bash
   cp .env.example .env
   ```
   Inside `.env`:
   ```env
   EXPO_PUBLIC_REST_COUNTRIES_API_KEY=your_rest_countries_v5_api_key
   # Optional override (defaults to https://api.restcountries.com/countries/v5):
   # EXPO_PUBLIC_REST_COUNTRIES_BASE_URL=https://api.restcountries.com/countries/v5
   ```
   > Without `EXPO_PUBLIC_REST_COUNTRIES_API_KEY`, the app boots normally (and login/UI works), while country API requests surface a helpful configuration error asking for the `.env` key. Never commit `.env` to Git.
4. **Start the Expo development server:**
   ```bash
   npx expo start
   ```
   Or using `package.json` scripts:
   ```bash
   npm start
   ```
5. **Open on a supported platform:**
   - **Physical device:** Scan the terminal QR code with **Expo Go** (Android) or the iOS Camera app (iOS with Expo Go installed).
   - **Android Emulator:** Press `a` in the Expo terminal or run `npm run android` (`expo start --android`).
   - **iOS Simulator (macOS with Xcode):** Press `i` in the Expo terminal or run `npm run ios` (`expo start --ios`).
   - **Web preview:** Press `w` or run `npm run web` (`expo start --web`). *(Note: `expo-secure-store` provides native encrypted Keychain/Keystore storage on iOS and Android; target iOS/Android for full secure-storage verification.)*

---

## Testing & Static Validation

- **Testing Framework:** `jest` (`~30.5.2`) with `jest-expo` (`~58.0.16`) and `@types/jest`.

### Commands (`package.json`)

| Script | Command | Purpose |
|---|---|---|
| `npm test` | `jest` | Run all 24 Jest test suites once |
| `npm run test:watch` | `jest --watch` | Run Jest interactively during development |
| `npm run test:coverage` | `jest --coverage` | Run tests and collect coverage across `src/**/*.{ts,tsx}` |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript checking across `src/` and `__tests__/` |
| `npm run lint` | `expo lint .` | Run Expo ESLint checks (`0` errors required) |

### Automated Coverage Areas (`24` Suites, `132` Tests)

- **Authentication & Secure Storage:** `secureStorage.test.ts`, `authSession.test.ts`, `rootNavigator.test.ts`, `loginValidation.test.ts`, `loginScreen.test.ts`, `registerValidation.test.ts`, `registerApi.test.ts`, `registerScreen.test.ts`
- **Countries & Details:** `countryMappers.test.ts`, `countriesApi.test.ts`, `countryListUtils.test.ts`, `countryCard.test.ts`, `homeScreen.test.ts`, `countryDetailsUtils.test.ts`, `countryDetailsScreen.test.ts`
- **Smart Search:** `smartSearch.test.ts` (fake-timer 300ms debouncing, combined query + region chip filtering, clear/reset flows)
- **Persistent Favourites:** `favouritesSlice.test.ts`, `favouritesStorage.test.ts`, `favouritesIntegration.test.ts` (duplicate protection, rollback on AsyncStorage failure, offline fallback cards)
- **Completed Countries Tracking (Additional Feature):** `completedSlice.test.ts`, `completedStorage.test.ts`, `completedIntegration.test.ts` (`Mark as Completed` → `Already Completed`, confirmation-gated removal, `Completed` tab, by-code fallback, restart persistence, Favourites isolation)
- **End-to-End Multi-Flow Integration:** `appFlowsIntegration.test.ts` (Auth → Home → 300ms Smart Search → Country Details → Persistent Favourites across simulated restart)
- **Dark Mode Bonus:** `themeDarkMode.test.ts` (Light/Dark tokens, AsyncStorage restoration & invalid/failure fallbacks, `AppShell` navigation theming, `ThemeToggleButton`, state isolation)

**Verified Validation Snapshot:** `npm run typecheck` (0 errors), `npm run lint` (0 errors), `npm test -- --ci` (`24/24` suites, `132/132` tests passing), and `npm run test:coverage -- --ci --coverageReporters="text-summary"` (`84.06%` statements / `84.46%` lines). Jest suites mock `globalThis.fetch`, `expo-secure-store`, `@react-native-async-storage/async-storage`, and React Navigation/hook bindings where appropriate; see [docs/TEST_PLAN.md](docs/TEST_PLAN.md) for testing boundaries.

---

## Application Screenshots & Demo Video

Genuine screenshots captured from **Pocket Passport** running on Android (Light Mode & Dark Mode):

### Core Assignment Flows & Theme Showcase

| Login (`Login.jpeg`) | Home Discovery (`Home.jpeg`) | Smart Search (`Search.jpeg`) |
| :---: | :---: | :---: |
| ![Login Screen](assets/screenshots/Login.jpeg) | ![Home Country Discovery](assets/screenshots/Home.jpeg) | ![Smart Search Results](assets/screenshots/Search.jpeg) |

| Country Details (`Detail.jpeg`) | Persistent Favourites (`Favourite.jpeg`) | Light Mode Theme (`Theme.jpeg`) |
| :---: | :---: | :---: |
| ![Country Details Screen](assets/screenshots/Detail.jpeg) | ![Saved Favourites Screen](assets/screenshots/Favourite.jpeg) | ![Light Mode Theme Showcase](assets/screenshots/Theme.jpeg) |

### Completed Countries Tracking *(Additional Feature)*

| Completed Countries (`Complete.jpeg`) | Removal Confirmation Modal (`Remove complete.jpeg`) |
| :---: | :---: |
| ![Completed Countries Tab](assets/screenshots/Complete.jpeg) | ![Remove Completed Confirmation Modal](assets/screenshots/Remove%20complete.jpeg) |

### Narrated Demo Video *(Pending Recording)*

- Target duration: $\le 3$ minutes (~1 minute live app demonstration covering login → list → details → add favourite → app restart persistence → Smart Search twist, followed by ~2 minute technical code walkthrough covering architecture, navigation, Redux/RTK Query, API isolation, storage, testing, and Smart Search).

---

## Future Improvements

Deferred outside the IN3210 Assignment 2 MVP scope:
- Optional custom backend & authenticated user cloud sync across devices.
- Passport travel journal, visit checklist, and QR-verified badge/stamp collection workflows.
- Smart destination matching / tailored recommendations built on user travel preferences.

---

## Documentation Index

- [AGENTS.md](AGENTS.md) — AI agent & developer engineering guardrails
- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — Product scope, functional/non-functional requirements, and user flows
- [TASKS.md](TASKS.md) — Phase-by-phase tracker mapped to GitHub issues `#1`–`#17`
- [AI_USAGE.md](AI_USAGE.md) — Transparent AI assistance & verification disclosure
- [docs/ASSIGNMENT_SUBMISSION_GUIDE.md](docs/ASSIGNMENT_SUBMISSION_GUIDE.md) — Pre-submission QA, testing, and deliverables guide
- [docs/ASSIGNMENT_CHECKLIST.md](docs/ASSIGNMENT_CHECKLIST.md) — Rubric & submission verification checklist
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Detailed layer architecture, state ownership, and feature flows
- [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) — DummyJSON & REST Countries v5 endpoint contracts
- [docs/DECISIONS.md](docs/DECISIONS.md) — Architectural Decision Records (`D-001`–`D-013`)
- [docs/TEST_PLAN.md](docs/TEST_PLAN.md) — Automated test suite breakdown & known limitations
- [docs/PROGRESS.md](docs/PROGRESS.md) — Chronological verified implementation log

---

## License & Acknowledgements

No open-source license file is currently included in this repository (`"private": true` in [`package.json`](package.json)); the codebase is submitted for IN3210 academic coursework evaluation.

Acknowledgements for third-party APIs and open-source packages used:
- [DummyJSON](https://dummyjson.com/) (`auth` and `users` demo endpoints)
- [REST Countries](https://restcountries.com/) (v5 country dataset)
- [Expo](https://expo.dev/), [React Native](https://reactnative.dev/), [Redux Toolkit](https://redux-toolkit.js.org/), [React Navigation](https://reactnavigation.org/), and [Feather Icons](https://feathericons.com/) via `@expo/vector-icons`

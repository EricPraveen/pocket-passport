# Implementation Task Tracker

Centralized tracker for **Pocket Passport** (IN3210 Assignment 2).
Update statuses only after implementation and verification are actually completed.

**Status Key:** `Not Started` · `In Progress` · `Completed` · `Blocked`

> **Current Status:** All mandatory code & test phases (`#1`–`#15`), optional Dark Mode bonus (`#16`), additional Completed Countries tracking (`EXT-01`), and core written documentation (`#17`) are implemented on the repository. **Pending before final submission:** interactive physical device/simulator QA walkthrough (`QA-02`), genuine screenshots (`assets/screenshots/*.png`), and narrated demo video ($\le 3$ minutes, `SUB-02`).

---

## Documentation Foundation

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `DOC-01` | Establish root guidance (`README.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `TASKS.md`, `AI_USAGE.md`) and `docs/` planning suite | Completed | None | `#1` |

---

## Phase 1: Project Setup and Configuration

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `SETUP-01` | Finalize Expo vs. bare React Native CLI decision in `docs/DECISIONS.md` and initialize Expo TypeScript project with minimal safe-area screen | Completed | `DOC-01` | `#2` |
| `SETUP-02` | Configure strict `tsconfig.json`, Expo ESLint (`eslint.config.js`), and npm scripts (`start`, `android`, `ios`, `web`, `lint`, `typecheck`) | Completed | `SETUP-01` | `#2` |
| `SETUP-03` | Install feature dependencies incrementally in their respective issues (Redux Toolkit, React Navigation, Feather icons, SecureStore, AsyncStorage, Jest) | Completed | `SETUP-01` | `#3`–`#16` |

## Phase 2: Shared UI and Theme Foundation

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `UI-01` | Define centralized theme tokens (`colors`, `typography`, `spacing`, `radius`, `shadows`, `ThemeProvider`) in `src/theme/` | Completed | `SETUP-01` | `#3` |
| `UI-02` | Build reusable `AppLoader`, `AppErrorState` (with retry), and `AppEmptyState` components using Feather icons (`AppIcon`) | Completed | `UI-01` | `#3` |
| `UI-03` | Build reusable accessible primitives (`AppButton`, `AppText`, `AppCard`, `AppInput`, `AppScreen`, `AppDivider`) enforcing $\ge 48\text{ dp}$ touch targets | Completed | `UI-01` | `#3` |

## Phase 3: Redux Toolkit and RTK Query Setup

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `STATE-01` | Configure Redux store (`src/store/index.ts`), typed `.withTypes()` hooks (`src/store/hooks.ts`), and `ReduxProvider` | Completed | `SETUP-01` | `#4` |
| `STATE-02` | Configure shared RTK Query `baseApi` (`src/services/api/baseApi.ts`) and cache tag definitions (`API_TAG_TYPES`) | Completed | `STATE-01` | `#4` |

## Phase 4: Authentication and Secure Session Management

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `NAV-01` | Create typed navigation (`AuthStack`, `MainStack`, `BottomTabNavigator`, `HomeStack`, `RootNavigator`) and placeholder screens | Completed | `UI-01`, `STATE-01` | `#5` |
| `AUTH-01` | Implement platform-secure token storage adapter (`src/services/storage/`) via Expo SecureStore with unit tests | Completed | `SETUP-01` | `#6` |
| `AUTH-02` | Integrate DummyJSON login/me endpoints, `authSlice`, `authSession` startup restoration, `useAuth`, and logout cleanup | Completed | `STATE-02`, `NAV-01`, `AUTH-01` | `#7` |
| `AUTH-03` | Build Login screen (`LoginScreen.tsx`, `loginValidation.ts`) with form validation, password toggle, loading/error states, and `Register` link | Completed | `UI-03`, `AUTH-02` | `#8` |
| `AUTH-04` | Build Register screen (`RegisterScreen.tsx`, `registerValidation.ts`) with validation and simulated registration (`POST /users/add`) | Completed | `UI-03`, `AUTH-02` | `#9` |

## Phase 5: Country Discovery and API Integration

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `CTRY-01` | Verify live REST Countries API docs/version, define `CountrySummary` & `CountryDetails` TypeScript types, and create RTK Query endpoints | Completed | `STATE-02` | `#10` |
| `CTRY-02` | Build reusable `CountryCard` component and Home country discovery list with loading, error+retry, and empty states | Completed | `UI-02`, `NAV-01`, `CTRY-01` | `#11` |

## Phase 6: Country Details

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `CTRY-03` | Build Country Details screen receiving only `countryCode` route param, fetching its own detail data, and safely rendering optional fields | Completed | `NAV-01`, `CTRY-01` | `#12` |

## Phase 7: Favourites and Persistence

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `FAV-01` | Implement `AsyncStorage` or `MMKV` favourites persistence adapter and Redux favourites slice (no duplicates, error handling) | Completed | `STATE-01` | `#13` |
| `FAV-02` | Connect favourite toggle on CountryCard and Country Details screen, and build persistent Favourites tab | Completed | `CTRY-02`, `CTRY-03`, `FAV-01` | `#13` |

## Phase 8: Smart Search (Assigned Twist)

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `SRCH-01` | Implement reusable `useDebounce` hook and pure Smart Search filtering utility | Completed | `CTRY-01` | `#14` |
| `SRCH-02` | Build SearchBar, region filter chips, combined search+region filtering, and empty-state reset on Home | Completed | `CTRY-02`, `SRCH-01` | `#14` |

## Phase 9: Testing and Quality Assurance

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `QA-01` | Write meaningful automated tests covering auth validation, Smart Search debounce/filtering, and favourites reducer/persistence | Completed | `AUTH-03`, `FAV-01`, `SRCH-01` | `#15` |
| `QA-02` | Run full Jest suite, ESLint (`0` errors), `tsc --noEmit`, and manual emulator/device verification across all flows | In Progress (Automated checks passed; device walkthrough pending `#17`) | `QA-01` | `#15` |

## Phase 10: Documentation and Submission Preparation

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `SUB-01` | Finalize `README.md` (setup, architecture, state choice, $\ge 3$ Key decisions), `AI_USAGE.md`, `docs/ASSIGNMENT_SUBMISSION_GUIDE.md`, and genuine screenshots in `assets/screenshots/` | In Progress (written docs finalized in `#17`; screenshots pending capture) | `QA-02` | `#17` |
| `SUB-02` | Record narrated demo video ($\le 3$ minutes) and run final verification against `docs/ASSIGNMENT_CHECKLIST.md` | Not Started | `SUB-01` | `#17` |

## Phase 11: Optional Bonus Features *(Implement Only After Phases 1–10 Are Complete)*

| Task ID | Task Description | Status | Dependencies | GitHub Issue |
|---|---|---|---|---|
| `BONUS-01` | Implement dark mode toggle persisted across app restarts | Completed | `UI-01`, `QA-02` | `#16` |

## Additional Extensions *(Beyond Original Assignment Scope)*

| Task ID | Task Description | Status | Dependencies | Reference |
|---|---|---|---|---|
| `EXT-01` | Implement persistent Completed Countries tracking, confirmation-based removal modal, and `Completed` bottom tab | Completed | `CTRY-03`, `FAV-01`, `NAV-01` | `feat/visited-countries-tracking` |

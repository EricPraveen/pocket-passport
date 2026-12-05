# Assignment Submission Guide – Pocket Passport

Final academic submission preparation and verification guide for **Pocket Passport**.

---

## A. Submission Overview

| Item | Verified Value |
|---|---|
| **Project Name** | Pocket Passport (*"Your world, in your pocket"*) |
| **Course** | IN3210 – Mobile Applications Development |
| **Assignment** | Assignment 2 – Build Your Own Discovery App |
| **Index Number** | `234163` |
| **Assigned Category** | **Travel & Countries** (last digit `3`) |
| **Assigned Twist** | **Smart Search** (second-last digit `6`) |
| **Deadline** | 13 December 2026, 11:59 PM |
| **Repository** | `https://github.com/EricPraveen/pocket-passport` |

---

## B. Assignment Requirement Checklist

Status reflects the actual repository on `main` (`#1`–`#16` merged; `#17` documentation in progress). Items requiring interactive hardware/emulator execution or external media capture remain **unchecked** until performed.

### 1. Mandatory Technical Requirements (`90 Marks`)

- [x] **Authentication & Validation (`15 marks`):** DummyJSON `POST /auth/login`, `GET /auth/me`, and simulated registration `POST /users/add` implemented; client-side validation (`loginValidation.ts`, `registerValidation.ts`); authenticated user displayed in Home header; clean logout; tokens stored exclusively in `Expo SecureStore` (`src/services/storage/secureStorage.ts`) with zero tokens in `AsyncStorage` or Redux state (verified in code & mocked tests; live device check pending below).
- [x] **Navigation (`10 marks`):** Separate unauthenticated (`AuthStack`) and authenticated (`MainStack`) flows gated by `RootNavigator`; `BottomTabNavigator` with `Home` and `Favourites`; `HomeStack` (`Home` → `CountryDetails`) with strictly typed `{ countryCode }` params.
- [x] **API Integration & Data Display (`15 marks`):** Home list consumes REST Countries v5 (`countriesApi.ts`) showing flag, common name, official name, capital, region, and formatted population; explicit loading, error-with-retry, and empty states; `CountryDetailsScreen` fetches independently by `countryCode` with safe fallbacks for missing optional fields.
- [x] **State Management & Persistence (`15 marks`):** Redux Toolkit (`store/index.ts`) + RTK Query (`baseApi`, `authApi`, `countriesApi`); shared `FavouriteButton` on cards, Country Details, and Favourites tab; duplicate-free `cca2` code persistence in `AsyncStorage` (`favouritesStorage.ts`) with rollback-on-failure.
- [x] **Assigned Twist — Smart Search (`10 marks`):** `useDebounce` (`300 ms`) local filtering across cached summaries in `useCountriesSearch` (zero network requests per keystroke); interactive `RegionFilterChips` (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`); clear empty state with tailored reset buttons.
- [x] **UI/UX & Responsiveness (`10 marks`):** Centralized theme tokens (`src/theme/`), consistent Feather icons via `AppIcon`, responsive layout primitives, and $\ge 48\text{ dp}$ touch targets across interactive controls.
- [x] **Code Quality & Testing (`15 marks`):** Strict TypeScript across `src/` and `__tests__/`, feature-based directory structure (`src/features/*`), ESLint `0` errors (`expo lint .`), `tsc --noEmit` `0` errors, and `21` Jest test suites (`121` passing tests, exceeding the $\ge 3$ requirement).

### 2. Optional Bonus Requirements (`Up to +5 Marks`)

- [x] **Remembered Dark Mode (`#16`):** High-contrast Light & Dark palettes, `themeSlice` + `AsyncStorage` persistence (`pocket_passport_theme_mode_v1`), `AppShell` startup restoration without flicker, `ThemeToggleButton` on Login & Home headers, and 7 automated tests in `__tests__/themeDarkMode.test.ts` (live visual inspection on device pending below).

### 3. Documentation, Git & Media Deliverables (`10 Marks`)

- [x] **Incremental Git History (`5 marks` total with README/decisions):** Feature-branch & PR history (`#1`–`#17`) using Conventional Commits (not a single bulk commit).
- [x] **README.md & Key Decisions:** Complete setup instructions, architecture overview, Redux Toolkit/RTK Query rationale, and 5 Key Architectural Decisions documented in [README.md](../README.md) & [DECISIONS.md](DECISIONS.md). *(Screenshot embeds still need real `.png` files once captured.)*
- [x] **AI_USAGE.md:** Transparent academic disclosure with recorded issue logs (`#10`–`#17`) and verified REST Countries v5 correction example.
- [x] **Genuine Application Screenshots (`assets/screenshots/`):** Captured `Login.jpeg`, `Home.jpeg`, `Detail.jpeg`, `Favourite.jpeg`, `Search.jpeg`, `Theme.jpeg`, `Complete.jpeg`, and `Remove complete.jpeg` from live Android app and embedded them in [README.md](../README.md).
- [ ] **Narrated Demo Video (`5 marks`, $\le 3$ minutes):** Record app flow (~1 min) + technical code walkthrough (~2 min).

---

## C. Feature Verification (Manual Device / Simulator QA)

Before recording screenshots and the demo video, run the app on Expo Go or an iOS/Android emulator with a valid `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` in `.env` and verify every interactive flow:

- [ ] **App Startup & Theme Gate (`AppShell`):** Cold launch renders smoothly without flickering into the wrong theme; defaults to Light Mode on first install.
- [ ] **Login Validation & Auth (`LoginScreen`):** Empty fields show field-level errors; password visibility toggle reveals/hides text; invalid credentials show server error without wiping password; valid DummyJSON credentials authenticate and enter `MainStack`.
- [ ] **Session Restoration & Logout (`RootNavigator`, `HomeScreen`):** Force-close and reopen the app—saved SecureStore session automatically restores `Home` with authenticated user's name in header; tapping **Logout** returns to `AuthStack` and reopening stays logged out.
- [ ] **Simulated Registration (`RegisterScreen`):** Navigate Login → Register, verify field validations and confirmation-password mismatch error, submit valid form, confirm simulated-account success notice appears, confirm form clears sensitive passwords, and return cleanly to Login.
- [ ] **Country Discovery (`HomeScreen`):** Country list loads with flags, capitals, regions, and populations; pull-to-refresh updates cleanly; airplane mode triggers `AppErrorState` (or refresh banner if cached) with working **Retry**.
- [ ] **Country Details (`CountryDetailsScreen`):** Tap a country card (and an edge-case territory such as Antarctica); confirm details load by code, optional missing fields render `"N/A"`/fallbacks safely, external map link opens safely, and back navigation works.
- [ ] **Smart Search, Debouncing & Region Chips:** Type rapidly in `CountrySearchBar` and confirm filtering waits until typing pauses (`~300 ms`), combine search text with region chips (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`), test a zero-match query, and verify `Clear search` / `Reset filters` restores the list cleanly.
- [ ] **Persistent Favourites (`FavouritesScreen`):** Toggle favourite hearts on `HomeScreen` cards and `CountryDetailsScreen`, confirm instant sync in the **Favourites** tab, force-close and reopen the app, and confirm saved favourites persist across restarts.
- [ ] **Remembered Dark Mode Toggle (`ThemeToggleButton`):** Toggle Dark Mode on `HomeScreen` or `LoginScreen`, inspect readability/contrast across Home, Details, Favourites, and Login, force-close and reopen the app, and verify Dark Mode is restored automatically.
- [ ] **Responsive Layout & Accessibility:** Verify portrait scrolling, keyboard avoidance on Login/Register, and comfortable tap targets across screen widths.

---

## D. Automated Testing & Static Validation Checklist

Latest verified results on branch `docs/issue-17-final-assignment-documentation` (matching merged `main`):

- [x] **TypeScript Check (`npm run typecheck`):** Passed (`tsc --noEmit`, `0` errors).
- [x] **ESLint Check (`npm run lint` + `npx eslint __tests__/*.ts jest.setup.js`):** Passed (`0` errors, `0` warnings).
- [x] **Jest Test Suite (`npm test -- --ci`):** Passed (`21/21` suites, `121/121` tests).
- [x] **Coverage Report (`npm run test:coverage -- --ci --coverageReporters="text-summary"`):** Passed (`84.91%` statements, `68.71%` branches, `76.92%` functions, `85.42%` lines).
- **Known Test Limitations:** Jest suites use mocked `globalThis.fetch`, mocked `expo-secure-store`, AsyncStorage's Jest mock, and React/hook mocks rather than live DummyJSON/REST Countries HTTP calls or physical device storage engines. Re-run `npm test`, `npm run lint`, and `npm run typecheck` after any final commit.

---

## E. Documentation Checklist

- [x] [README.md](../README.md) — Overview, assignment info, implemented vs. pending features, verified stack, architecture/decisions summary, API docs, setup, testing, screenshot checklist, and acknowledgements.
- [x] [AI_USAGE.md](../AI_USAGE.md) — Honest academic AI disclosure, verifiable tool/contribution categories, responsibility statement, `#10`–`#17` log, and REST Countries v5 correction example.
- [x] [docs/ARCHITECTURE.md](ARCHITECTURE.md) — Layer architecture, data flows, state ownership matrix, and sections for Issues `#3`–`#16`.
- [x] [docs/API_INTEGRATION.md](API_INTEGRATION.md) — DummyJSON & REST Countries v5 contracts, overfetching guards, and error handling.
- [x] [docs/TEST_PLAN.md](TEST_PLAN.md) — Automated test coverage across all 21 suites and known test limitations.
- [x] [docs/DECISIONS.md](DECISIONS.md) — Architectural Decision Records `D-001`–`D-013`.
- [x] [docs/ASSIGNMENT_SUBMISSION_GUIDE.md](ASSIGNMENT_SUBMISSION_GUIDE.md) — Final submission readiness guide.
- [x] `assets/screenshots/*.jpeg` — Genuine mobile screenshots captured and embedded in `README.md`.

---

## F. Final Submission Preparation

- [ ] Merge Issue `#17` documentation PR into `main` cleanly with passing CI checks.
- [ ] Verify clean working tree (`git status`) with **no** `.env`, tokens, build binaries, or keystores tracked (`git ls-files | grep -E "^\.env$"` returns empty).
- [ ] Verify the GitHub repository (`https://github.com/EricPraveen/pocket-passport`) is **publicly readable** for the IN3210 evaluator before the deadline.
- [ ] Perform a clean-clone dry run if possible (`git clone`, `npm install`, `cp .env.example .env`, set API key, `npx expo start`) to confirm setup steps reproduce smoothly.
- [ ] Record the **narrated demonstration video ($\le 3$ minutes)**:
  - **~1 min live app demonstration:** Login → Home country discovery → Country Details → Favourite toggle → Restart app (favourites & theme persisted) → Smart Search & region filter chips → Logout.
  - **~2 min technical code walkthrough:** Feature-based `src/` layout, typed navigation (`{ countryCode }` boundary), Redux Toolkit + RTK Query multi-origin `baseApi`, SecureStore vs. AsyncStorage separation, 300ms Smart Search, and automated Jest suite.
- [x] Upload screenshots (`Login.jpeg`, `Home.jpeg`, `Detail.jpeg`, `Favourite.jpeg`, `Search.jpeg`, `Theme.jpeg`, `Complete.jpeg`, `Remove complete.jpeg`), update README screenshot links, and verify all required deliverables match the official IN3210 assignment submission instructions before **13 December 2026, 11:59 PM**.

---

## G. Final Repository Status Summary

| Category | Current Status | Notes |
|---|---|---|
| **Mandatory Code & Features (`FR-01`–`FR-14`, `NFR-01`–`NFR-06`)** | **Implemented** | All application features, architecture, type safety, ESLint, and 21 Jest suites (`121` tests) complete and passing. |
| **Optional Bonus (`#16` Dark Mode)** | **Implemented** | Persistent Light/Dark theme with `AppShell` startup gate and 7 unit/integration tests. |
| **Core Written Documentation (`#17`)** | **Completed on PR branch** | `README.md`, `AI_USAGE.md`, `ASSIGNMENT_SUBMISSION_GUIDE.md`, and `docs/` aligned to actual codebase. |
| **Remaining Before Submission** | **Demo Video Pending** | Record narrated $\le 3$ min demo video (`SUB-02`) and confirm public GitHub repository visibility before **13 December 2026, 11:59 PM**. |

# Project Context – Pocket Passport

## 1. Project Name & Purpose

**Pocket Passport** (*"Your world, in your pocket"*) is a cross-platform React Native mobile discovery application developed for **IN3210 – Mobile Applications Development (Assignment 2)**. It allows users to sign in, explore countries worldwide via a public API, inspect rich country profiles, save personal favourites persistently across restarts, and quickly narrow results using Smart Search.

## 2. Target Users & Use Cases

- **Curious Travellers & Trip Planners:** Browse countries by region, compare basic demographics (capital, population, currencies, languages), and bookmark destinations for future trips.
- **Students & Geography Learners:** Quickly search countries by name, filter by geographic region, and inspect structured country profiles on mobile.

## 3. Assignment Context

- **Module:** IN3210 – Mobile Applications Development
- **Assessment:** Assignment 2 – Build Your Own Discovery App
- **Deadline:** 13 December 2026, 11:59 PM
- **Student Index Number:** `234163`
  - **Last digit (`3`):** **Travel & Countries** domain
  - **Second-last digit (`6`):** **Smart Search** twist

## 4. Application Concept

Users begin at an authentication flow (Login or simulated Registration) backed by DummyJSON. Once authenticated, the app transitions to a bottom-tabbed workspace featuring **Home (Explore)** and **Favourites**. From Home, users browse country summary cards, apply debounced search and region filter chips, and tap any country card to open **Country Details**, which loads full country information by country code and allows toggling favourite status.

## 5. Functional Requirements

### Mandatory Assignment Features
1. **User Authentication:**
   - Login and Registration screens with client-side input validation and field-level error messages.
   - Simulated registration via DummyJSON `POST /users/add`, redirecting to Login.
   - Login via DummyJSON authentication endpoint; display the authenticated user's name in the header or profile.
   - Secure auth token persistence and session restoration on launch; clear secure session on logout.
2. **Navigation:**
   - Separate unauthenticated (`Auth`) and authenticated (`Main`) navigation stacks.
   - Bottom tab navigator containing at least **Home** and **Favourites**.
   - **Home → Details** stack navigation with strictly typed route parameters (Details receives only the country code/ID).
3. **Country Discovery (Home Screen):**
   - Fetch country summary records from REST Countries API.
   - Render cards with flag, common name, capital (with safe fallback), and region.
   - Display explicit loading, error-with-retry, and empty states.
4. **Country Details Screen:**
   - Receive country identifier/code from route params and fetch country details independently.
   - Display available fields (official name, flag/coat of arms, capital, region/subregion, population, area, currencies, languages, time zones, borders, maps link) while safely handling missing optional fields.
   - Include a favourite toggle synchronized with app state and local storage.
5. **Favourites:**
   - Toggle favourite status from both the country list and Details screen.
   - Display saved countries in the **Favourites** tab.
   - Persist favourites locally across app restarts without duplicates.
6. **Smart Search (Assigned Twist):**
   - Debounced text search input so filtering/API work does not fire on every keystroke.
   - Region filter chips (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, etc.) that combine cleanly with search text.
   - Clear empty state and reset option when no countries match.

## 6. Non-Functional Requirements

- **Type Safety:** TypeScript throughout application and test code.
- **Security:** Auth tokens stored strictly in platform-secure storage (iOS Keychain / Android Keystore via Expo SecureStore); never stored in `AsyncStorage` or `MMKV`, never logged, and never committed.
- **Performance:** Debounced Smart Search (~300–400 ms) operating locally on cached country data; RTK Query caching and field-filtered API calls where supported to avoid overfetching.
- **UI/UX & Accessibility:** Consistent centralized theme tokens, Feather icons across the app, responsive layouts across screen widths, and minimum touch target size of **48 dp / 44 pt**.
- **Maintainability & Testing:** Feature-based folder structure, ESLint with zero errors, and at least three meaningful automated tests (Jest and/or Maestro).

## 7. Core User Flows

### Authentication Flow
`App Launch` → Check secure token storage → If valid session exists, enter `Main Tabs`; otherwise show `Login` (with link to `Register`) → Validate inputs → Call DummyJSON → Store token in SecureStore → Navigate to `Home`. Logout clears SecureStore and resets session state.

### Country Discovery & Smart Search Flow
`Home` loads summary list via RTK Query → User types in SearchBar → `useDebounce` delays update → Combined text + selected region chip filters loaded dataset → Displays matching cards or explicit Empty State with reset button.

### Country Details & Favourites Flow
User taps a country card → Navigates to `Details` with `{ countryCode }` → Details screen queries REST Countries by code → Renders profile with safe fallbacks → User taps favourite icon → Redux favourites slice updates and persists country code to `AsyncStorage`/`MMKV` → Reflected immediately in `Home`, `Details`, and `Favourites` tab across restarts.

## 8. API Integration & Technology Stack

- **Stack:** React Native, **Expo** (SDK 58), TypeScript, Redux Toolkit + RTK Query, React Navigation, Expo SecureStore, AsyncStorage, Feather Icons (`@expo/vector-icons`), Jest.
- **APIs:** DummyJSON (authentication) and REST Countries v5 (country discovery/details). See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md).

## 9. Constraints & Assumptions

- **No Custom Backend:** No Spring Boot, PostgreSQL, or custom server exists or is permitted in assignment scope.
- **DummyJSON Simulated Registration:** `POST /users/add` simulates user creation and returns a mock response; it does not persist a real login account on DummyJSON servers. Users must log in using valid DummyJSON credentials after simulated registration (or handle demo flow clearly in UI/docs).
- **REST Countries Optional Fields:** Some territories lack capitals, borders, or currencies; UI must never assume every field exists.
- **Recorded Decisions:** Architecture and library choices (Expo SDK 58 managed workflow, REST Countries v5 endpoints/field selection, `AsyncStorage` persistence, pure form validation, and remembered Light/Dark theme architecture) are recorded in [docs/DECISIONS.md](docs/DECISIONS.md).

## 10. Scope Boundary: Mandatory vs. Optional

| Category | Scope | Examples |
|---|---|---|
| **Mandatory Assignment** | Required for 100 base marks | Auth + SecureStore, Typed Navigation, REST Countries Home & Details, RTK Query, Persistent Favourites, Smart Search, Theme + Feather icons, $\ge 3$ tests, README, `AI_USAGE.md`, Demo video ($\le 3$ min) |
| **Optional Bonus (+5 marks)** | Pick at most one **after** mandatory items are done | Dark mode toggle remembered across restarts (Issue `#16`), Reanimated interaction, or extra RNTL component tests |
| **Out of Scope (Future Only)** | Not part of IN3210 Assignment 2 | Spring Boot + PostgreSQL backend, cloud trip sync, travel journal/photos, budget tracker, community reviews/likes |

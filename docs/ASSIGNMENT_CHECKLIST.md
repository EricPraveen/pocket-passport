# Assignment Submission Checklist

Pre-submission verification checklist for **Pocket Passport** (IN3210 Assignment 2 · Index `234163` · Deadline: **13 December 2026, 11:59 PM**).

> **Note:** All implementation and submission items below are currently **pending**. Only check an item after running and inspecting the actual feature or check.

---

## 1. Mandatory Technical Requirements

- [ ] **Authentication & Validation (`15 marks`):**
  - [ ] Login and simulated registration (`POST /users/add` → redirect to Login) using DummyJSON.
  - [ ] Sensible client-side input validation with clear field-level errors.
  - [ ] Authenticated user's name shown in header or profile; logout clears session.
  - [ ] Auth token stored strictly in Keychain/Keystore (e.g., Expo SecureStore) — **zero tokens in AsyncStorage or MMKV**.
- [ ] **Navigation (`10 marks`):**
  - [ ] Separate unauthenticated (`Auth`) and authenticated (`Main`) flows.
  - [ ] Bottom tabs including **Home** and **Favourites** at minimum.
  - [ ] **Home → Details** stack with typed route parameters.
- [ ] **API Integration & Data Display (`15 marks`):**
  - [ ] Home displays country cards from REST Countries API (flag/image, name, capital/region).
  - [ ] Explicit loading, error-with-retry, and empty states.
  - [ ] Country Details receives country code/ID only (not full object) and fetches its own data, handling missing optional fields safely.
- [ ] **State Management & Persistence (`15 marks`):**
  - [ ] Redux Toolkit + RTK Query (or justified Redux async pattern) managing API/app state.
  - [ ] Favourites can be added/removed from list and Details, appear in Favourites tab, and persist across app restarts (`AsyncStorage` or `MMKV`).
- [ ] **Assigned Twist — Smart Search (`10 marks`):**
  - [ ] Debounced search input (no filtering or API calls on every keystroke).
  - [ ] Region filter chips working cleanly alongside search text.
  - [ ] Clear empty state and reset control when nothing matches.
- [ ] **UI/UX & Responsiveness (`10 marks`):**
  - [ ] Centralized theme tokens (`colors`, `spacing`, `typography`) and **Feather** icons throughout.
  - [ ] Responsive layouts with touch targets $\ge 48\text{ dp} / 44\text{ pt}$.
- [ ] **Code Quality & Testing (`15 marks`):**
  - [ ] TypeScript throughout; feature-based folder structure.
  - [ ] ESLint passes with zero errors; `tsc --noEmit` passes.
  - [ ] At least **three meaningful automated tests** (Jest and/or Maestro) passing.

---

## 2. Documentation, Git & Demo Deliverables (`10 marks`)

- [ ] **Git History (`5 marks`):** Public GitHub repository with incremental feature-based commits (not a single bulk commit).
- [ ] **README.md:** Includes setup steps, architecture overview, state-management choice explanation, at least **three Key decisions** in your own words, and screenshots:
  - [ ] `assets/screenshots/login.png`
  - [ ] `assets/screenshots/home.png`
  - [ ] `assets/screenshots/details.png`
  - [ ] `assets/screenshots/favourites.png`
  - [ ] `assets/screenshots/smart-search.png`
- [ ] **AI_USAGE.md:** Truthfully documents AI tools used and at least one real correction made to AI output with explanation.
- [ ] **Demo Video (`5 marks`, $\le 3$ minutes):**
  - [ ] ~1 min app flow: login → list → details → add favourite → restart app → favourites persisted → Smart Search twist.
  - [ ] ~2 min narrated code walkthrough: architecture, navigation, Redux/RTK Query, API layer, SecureStore/AsyncStorage, tests, and Smart Search implementation.
- [ ] *(Optional)* Release APK attached as a GitHub release.

---

## 3. Optional Bonus Feature *(Up to +5 Marks — Implement Only After Mandatory Items Pass)*

- [ ] Remembered dark mode toggle persisted across restarts (or Reanimated interaction / extra RNTL component tests).

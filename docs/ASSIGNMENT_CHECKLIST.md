# Assignment Submission Checklist

Pre-submission verification checklist for **Pocket Passport** (IN3210 Assignment 2 · Index `234163` · Deadline: **13 December 2026, 11:59 PM**).

> **Note:** Core implementation (`#1`–`#15`), optional Dark Mode bonus (`#16`), travel UI redesign, genuine device screenshots (`assets/screenshots/`), and documentation (`#17`) are complete and verified. Only the **narrated demo video ($\le 3$ minutes, `SUB-02`)** and final repository visibility check remain before submission. See [ASSIGNMENT_SUBMISSION_GUIDE.md](ASSIGNMENT_SUBMISSION_GUIDE.md) for details.

---

## 1. Mandatory Technical Requirements

- [ ] **Authentication & Validation (`15 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Login and simulated registration (`POST /users/add` → redirect to Login) using DummyJSON.
  - [ ] Sensible client-side input validation with clear field-level errors.
  - [ ] Authenticated user's name shown in header or profile; logout clears session.
  - [ ] Auth token stored strictly in Keychain/Keystore (Expo SecureStore) — **zero tokens in AsyncStorage or MMKV**.
- [ ] **Navigation (`10 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Separate unauthenticated (`Auth`) and authenticated (`Main`) flows.
  - [ ] Bottom tabs including **Home** and **Favourites**.
  - [ ] **Home → Details** stack with typed route parameters.
- [ ] **API Integration & Data Display (`15 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Home displays country cards from REST Countries v5 API (flag/image, name, capital/region).
  - [ ] Explicit loading, error-with-retry, and empty states.
  - [ ] Country Details receives country code/ID only (not full object) and fetches its own data, handling missing optional fields safely.
- [ ] **State Management & Persistence (`15 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Redux Toolkit + RTK Query managing API/app state.
  - [ ] Favourites can be added/removed from list and Details, appear in Favourites tab, and persist across app restarts (`AsyncStorage`).
- [ ] **Assigned Twist — Smart Search (`10 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Debounced search input (`300 ms`, no filtering or API calls on every keystroke).
  - [ ] Region filter chips working cleanly alongside search text.
  - [ ] Clear empty state and reset control when nothing matches.
- [ ] **UI/UX & Responsiveness (`10 marks`):** *(implemented & mocked-test verified; live device QA pending)*
  - [ ] Centralized theme tokens (`colors`, `spacing`, `typography`) and **Feather** icons throughout.
  - [ ] Responsive layouts with touch targets $\ge 48\text{ dp} / 44\text{ pt}$.
- [x] **Code Quality & Testing (`15 marks`):**
  - [x] TypeScript throughout; feature-based folder structure.
  - [x] ESLint passes with zero errors; `tsc --noEmit` passes.
  - [x] At least **three meaningful automated tests** (Jest and/or Maestro) passing (`21` Jest suites, `121` passing tests).

---

## 2. Documentation, Git & Demo Deliverables (`10 marks`)

- [x] **Git History (`5 marks`):** Feature-branch & PR commits (`#1`–`#17`) rather than a single bulk commit *(verify public visibility on GitHub before final submission)*.
- [x] **README.md:** Includes setup steps, architecture overview, state-management choice explanation, at least **three Key decisions** in your own words, and genuine screenshots:
  - [x] `assets/screenshots/Login.jpeg`
  - [x] `assets/screenshots/Home.jpeg`
  - [x] `assets/screenshots/Detail.jpeg`
  - [x] `assets/screenshots/Favourite.jpeg`
  - [x] `assets/screenshots/Search.jpeg`
  - [x] Additional showcase captures: `Theme.jpeg`, `Complete.jpeg`, `Remove complete.jpeg`
- [x] **AI_USAGE.md:** Truthfully documents AI tools used and at least one real correction made to AI output with explanation.
- [ ] **Demo Video (`5 marks`, $\le 3$ minutes):**
  - [ ] ~1 min app flow: login → list → details → add favourite → restart app → favourites persisted → Smart Search twist.
  - [ ] ~2 min narrated code walkthrough: architecture, navigation, Redux/RTK Query, API layer, SecureStore/AsyncStorage, tests, and Smart Search implementation.
- [ ] *(Optional)* Release APK attached as a GitHub release.

---

## 3. Optional Bonus Feature *(Up to +5 Marks — Implement Only After Mandatory Items Pass)*

- [x] Remembered dark mode toggle persisted across restarts (implemented in `#16`, covered by automated Jest tests; verify visually during device QA walkthrough).

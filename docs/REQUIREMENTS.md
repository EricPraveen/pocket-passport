# Requirements Specification & Traceability

This document tracks mandatory assignment requirements, non-functional constraints, and optional bonus work for **Pocket Passport** (IN3210 Assignment 2, Index `234163`).

## 1. Assignment Identity Mapping

- **Last digit (`3`):** Travel & Countries domain (REST Countries API)
- **Second-last digit (`6`):** Smart Search twist (debounced search + filter chips + clear empty state)

---

## 2. Functional Requirements (Mandatory)

| ID | Category | Requirement | Planned Verification |
|---|---|---|---|
| `FR-01` | Authentication | User login via DummyJSON with form input validation and clear field-level errors | Validation unit tests + manual login flow |
| `FR-02` | Authentication | Registration screen with validation; simulated via DummyJSON `POST /users/add`, redirecting to Login | Validation unit tests + manual registration flow |
| `FR-03` | Authentication | Display authenticated user's name in header or profile; support logout clearing session | Manual session & logout verification |
| `FR-04` | Security | Persist auth tokens strictly in platform-secure Keychain/Keystore storage (e.g., Expo SecureStore); never `AsyncStorage` or `MMKV` | Code inspection + restart session check |
| `FR-05` | Navigation | Separate unauthenticated (`Auth`) and authenticated (`Main`) navigation flows using React Navigation | Manual navigation flow test |
| `FR-06` | Navigation | Bottom tab navigator with at least **Home** and **Favourites** tabs | Manual tab navigation check |
| `FR-07` | Navigation | **Home → Details** stack with strictly typed route parameters; Details receives country ID/code only | TypeScript check (`tsc --noEmit`) + route param review |
| `FR-08` | Discovery | Home screen fetches country summary items from REST Countries API and displays cards (flag/image, name, capital/region) | API integration + UI inspection |
| `FR-09` | Discovery | Explicit `loading`, `error` (with retry button), and `empty` states on data-driven views | State simulation / offline retry test |
| `FR-10` | Details | Country Details screen loads its own full country data by identifier/code and handles missing optional fields safely | Network inspection + edge-case country test |
| `FR-11` | Favourites | Add/remove favourite countries from both the country list and Details screen; view saved items on the Favourites tab | Reducer tests + UI sync verification |
| `FR-12` | Favourites | Persist favourites locally across app restarts (`AsyncStorage` or `MMKV`) without duplicate entries | Storage unit tests + app restart test |
| `FR-13` | Smart Search | Debounced text search so filtering/API calls do not execute on every keystroke | Debounce unit test + UI verification |
| `FR-14` | Smart Search | Region filter chips combined accurately with text search, plus a clear empty state and reset control when no matches exist | Filter unit tests + empty-state check |

---

## 3. Non-Functional Requirements (Mandatory)

| ID | Category | Requirement | Planned Verification |
|---|---|---|---|
| `NFR-01` | State Management | Redux Toolkit with RTK Query (or documented Redux async alternative) managing server state and caching | Store code review + `README.md` explanation |
| `NFR-02` | Type Safety | Strict TypeScript across application and test files | `tsc --noEmit` with zero errors |
| `NFR-03` | Code Quality | Feature-based folder structure (`src/features/*`) and ESLint passing with zero errors | `npm run lint` + directory inspection |
| `NFR-04` | UI & Design | Centralized theme tokens (`colors`, `spacing`, `typography`) and consistent **Feather** icons throughout | Theme & UI audit |
| `NFR-05` | Accessibility | Responsive layout across screen sizes with minimum touch target size of **48 dp / 44 pt** | Component style audit + device check |
| `NFR-06` | Testing | At least **three meaningful automated tests** using Jest (and/or Maestro) | Jest / Maestro test execution |
| `NFR-07` | Deliverables | Public GitHub repo with feature-based commits, complete `README.md`, `AI_USAGE.md`, screenshots, and narrated demo video ($\le 3$ min) | Pre-submission review via [ASSIGNMENT_CHECKLIST.md](ASSIGNMENT_CHECKLIST.md) |

---

## 4. Optional Bonus Features *(Not Mandatory)*

Up to **+5 bonus marks** (choose at most one **after** all mandatory requirements are verified):
- Remembered dark mode toggle persisted across app restarts (Issue `#16`).
- Smooth Reanimated interaction (e.g., animated favourite button or swipe-to-remove).
- Component tests with React Native Testing Library beyond the three required tests.

## 5. Explicitly Out of Scope

- Custom backend server (e.g., Spring Boot), PostgreSQL database, cloud sync, community reviews/likes, social feeds, or booking/payment features.

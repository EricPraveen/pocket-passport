# Test Plan

Minimum assignment target: **at least three meaningful automated tests** using Jest and/or Maestro, alongside zero ESLint errors and clean TypeScript compilation.

> **Current Status:** Test runner and test suites are **not yet implemented** (tracked under Issues `#2` and `#15`).

---

## 1. Planned Unit & Logic Tests (Jest)

### A. Authentication Input Validation
- Rejects empty username/email/password fields with clear field-level messages.
- Rejects malformed registration fields (e.g., short password, invalid email format).
- Accepts valid login and registration inputs.

### B. Country Discovery & Details Normalization
- Safely maps valid REST Countries payloads into `CountrySummary` and `CountryDetails`.
- Handles missing optional fields (missing `capital`, `currencies`, `languages`, or `borders`) without throwing runtime errors.

### C. Favourites State & Persistence
- Adds a country code cleanly to favourites.
- Prevents duplicate entries when adding an already-favourited country.
- Removes a country code cleanly.
- Restores persisted favourites from storage adapter and handles corrupted/empty storage gracefully.

### D. Smart Search (Assigned Twist)
- Debounce hook/utility does **not** invoke search/filtering before the configured debounce interval elapses.
- Text search is case-insensitive and matches expected country names.
- Region chip filters results accurately.
- Search text and region chip combine cleanly.
- Empty result state triggers cleanly when no countries match, and reset restores the full list.

---

## 2. Planned Integration & E2E Flows (Manual / RNTL / Maestro)

- **Auth Flow:** Login failure displays error; valid login stores token in SecureStore and navigates to Home; logout clears SecureStore and returns to Login.
- **Navigation Boundary:** Tapping a country card navigates to Details with `countryCode` only, and Details fetches its own country profile.
- **Resilience:** Loading indicator, network error + retry button, and empty state behave accurately.
- **Persistence:** Favourites added on Home or Details remain present on the Favourites tab after restarting the app.

---

## 3. Quality Gates (Run After Each Feature)

Once the React Native TypeScript project is initialized (`#2`):
- `npx tsc --noEmit` (TypeScript check)
- `npm run lint` (ESLint with zero errors)
- `npm test` (Jest suite)

Record actual commands, dates, and observed results in [PROGRESS.md](PROGRESS.md).

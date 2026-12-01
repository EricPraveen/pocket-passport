# API Integration Plan

This document defines how **Pocket Passport** integrates external public APIs. No custom backend server is used for the assignment phase.

> **Mandatory Rule:** Before writing RTK Query endpoints or TypeScript interfaces, verify exact endpoints, HTTP methods, query parameters, and response fields against the **live official API documentation**. Never invent or assume unverified response fields.

---

## 1. Authentication API — DummyJSON

- **Official Documentation:** `https://dummyjson.com/docs/auth`
- **Role in App:** Handles user login and simulated user registration.

### Planned Responsibilities
- **Login:** Authenticate user credentials against DummyJSON's documented login endpoint and extract the returned auth token and user display details (e.g., name/username).
- **Simulated Registration:** Submit validated registration inputs to DummyJSON's documented `POST /users/add` endpoint, handle the response, and redirect the user to the Login screen.
- **Session Handling:** Store the auth token exclusively via `secureTokenStorage` (Keychain/Keystore). Never persist tokens in `AsyncStorage` or `MMKV`, and never log tokens or passwords.

### Important DummyJSON Considerations
- `POST /users/add` simulates adding a user and does **not** persist a new account on DummyJSON's server for subsequent real login. The UI and README should handle and explain this clearly for testing/demoing.
- Verify exact token field names (`accessToken` vs `token`, `refreshToken`, expiration, etc.) from live DummyJSON docs during Issue `#7` implementation.

---

## 2. Country Data API — REST Countries

- **Official Documentation:** `https://restcountries.com/`
- **Role in App:** Supplies country summary data for Home discovery and detailed country profiles for Country Details.

### Planned Data Needs & Overfetching Control

1. **Home / Country List (`CountrySummary`):**
   - Request only the minimal fields required for summary cards and Smart Search filtering (where the endpoint supports field selection, e.g. `?fields=...`):
     - Stable identifier/code (e.g., `cca3` / `cca2`)
     - Common name
     - Flag image / emoji
     - Capital (optional — may be absent for some territories)
     - Region
     - Population (optional summary metric)
2. **Country Details (`CountryDetails`):**
   - Triggered independently when the Details screen mounts using only the `countryCode` navigation parameter.
   - Displays available detail fields (official name, flag & coat of arms, capital & coordinates, region & subregion, population, area, currencies, languages, time zones, borders, maps links) with safe fallbacks whenever optional fields are missing.

### Smart Search Strategy
- Because the Home country list is finite and cached by RTK Query, **Smart Search** debounces user input (`~300–400 ms`) and filters the cached summary list locally in combination with selected region filter chips—avoiding redundant API calls on every keystroke.

---

## 3. Error Handling, Normalization & Resilience

All API integrations must handle:
- **Network unavailable / offline errors** with a clear retry action.
- **Non-2xx HTTP responses** (e.g., 400 invalid credentials, 404 country not found, 429 rate limits, 5xx server errors) mapped to user-friendly error messages.
- **Missing optional fields** (e.g., Antarctica or territories lacking capitals, currencies, or border countries) handled via defensive TypeScript types and UI fallbacks (e.g., `"N/A"` or conditional rendering).
- **Empty results** clearly distinguished from loading and error states.
- **Response normalization** inside `src/features/*/api/` mappers so screen components consume clean domain models rather than raw third-party payloads.

See also [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md).

# API Integration Plan

This document defines how **Pocket Passport** integrates external public APIs. No custom backend server is used for the assignment phase.

> **Mandatory Rule:** Before writing RTK Query endpoints or TypeScript interfaces, verify exact endpoints, HTTP methods, query parameters, and response fields against the **live official API documentation**. Never invent or assume unverified response fields.

---

## 1. Authentication API — DummyJSON

- **Official Documentation:** `https://dummyjson.com/docs/auth` · `https://dummyjson.com/docs/users`
- **Base URLs (`src/features/auth/api/authApi.ts`):** `https://dummyjson.com/auth` and `https://dummyjson.com/users`
- **Role in App:** Handles user login, token validation/current user lookup, and simulated user registration.

### Implemented Endpoints (Issues `#7` & `#9`)
1. **Login (`POST https://dummyjson.com/auth/login`)**
   - **Headers:** `Content-Type: application/json`
   - **Request Body:** `{ username: string, password: string, expiresInMins?: number }`
   - **Response Fields:** `{ id, username, email, firstName, lastName, gender, image, accessToken, refreshToken }`
   - **Handling:** Invoked with `{ track: false }` so tokens are never cached in Redux mutation state; `accessToken` is saved strictly to `Expo SecureStore`, while only non-sensitive `AuthenticatedUser` fields (`id`, `username`, `email`, `firstName`, `lastName`, `gender`, `image`) are stored in `authSlice`.
2. **Current Authenticated User (`GET https://dummyjson.com/auth/me`)**
   - **Headers:** `Authorization: Bearer <accessToken>`
   - **Behavior:** Opts into `AUTH_REQUIRED_HEADER` (`X-Requires-Auth: 'true'`), which causes `baseApi`'s `prepareHeaders` to read the token from `secureTokenStorage`, attach `Authorization: Bearer <token>`, and strip the internal marker header. Public endpoints (such as future REST Countries calls) never include this marker and never receive DummyJSON credentials.
   - **Session Restoration:** Called on app startup whenever a saved token exists in `SecureStore`. HTTP `401`/`403` clears the invalid token; transient network errors preserve the token and report a network error state for retry.
3. **Simulated User Registration (`POST https://dummyjson.com/users/add`)**
   - **Headers:** `Content-Type: application/json`
   - **Request Body:** `{ firstName: string, lastName: string, username: string, email: string, password: string }` (client-only `confirmPassword` is never transmitted).
   - **Response Fields:** `{ id: number, firstName?, lastName?, username?, email? }`.
   - **Handling:** Invoked with `{ track: false }` so registration passwords are never held in Redux state. Does **not** authenticate the user or persist a token.

### Important DummyJSON Limitations
- **Simulated Registration (`POST /users/add`):** DummyJSON simulates creating a user and echoes a generated `id`, but does **not** store the account on the server. Newly registered credentials cannot be used to log in through `POST /auth/login`; users must sign in with valid DummyJSON user credentials.
- **Demo Nature:** DummyJSON is a public demo authentication API, not production identity infrastructure. Refresh-token rotation is not implemented unless required by a specific assignment flow.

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

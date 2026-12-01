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
   - **Behavior:** Opts into `AUTH_REQUIRED_HEADER` (`X-Requires-Auth: 'true'`), which causes `baseApi`'s `prepareHeaders` to read the token from `secureTokenStorage`, attach `Authorization: Bearer <token>`, and strip the internal marker header. Separate endpoints (such as REST Countries calls) never include this marker and never receive DummyJSON credentials.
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

## 2. Country Data API — REST Countries v5

- **Official Documentation:** `https://restcountries.com/docs/countries`
- **Active Base URL:** `https://api.restcountries.com/countries/v5` (overrideable via `EXPO_PUBLIC_REST_COUNTRIES_BASE_URL`; legacy `v3.1` endpoints now return HTTP `301` → `countries.version_deprecated`).
- **Authentication Header:** `Authorization: Bearer <EXPO_PUBLIC_REST_COUNTRIES_API_KEY>` read at runtime from local `.env` (never stored in source control, `SecureStore`, `AsyncStorage`, or `MMKV`, and strictly isolated from DummyJSON tokens via explicit headers in `countriesApi.ts`).
- **Role in App:** Supplies normalized country summary data for Home discovery and detailed country profiles for Country Details.

### Implemented Endpoints & Overfetching Control (`src/features/countries/api/countriesApi.ts`)

1. **Country List (`getAllCountries` → `GET /countries/v5?limit=100&offset=...&response_fields=...`):**
   - Requests only compact projection fields via `response_fields`: `names.common,names.official,codes.alpha_2,codes.alpha_3,capitals,region,population,flag.emoji,flag.url_png,flag.url_svg,flag.description`.
   - Automatically pages through `data.meta.more` (`limit=100`, safe page limit guard) so complete country datasets load on both free and paid plans, then caches the result in RTK Query (`Countries` tags, `keepUnusedDataFor: 300`).
2. **Name Search (`searchCountriesByName` → `GET /countries/v5/name?q={query}&limit=100&response_fields=...`):**
   - Encodes query strings safely with `encodeURIComponent`, skips empty/whitespace queries with zero network requests, and maps HTTP `404` empty matches cleanly to `[]`.
3. **Region Filter (`getCountriesByRegion` → `GET /countries/v5/region/{region}?limit=100&offset=...&response_fields=...`):**
   - Supports the six REST Countries regions (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, `Antarctic`) and paginates via `data.meta.more`.
4. **Country Details (`getCountryByCode` → `GET /countries/v5/codes.alpha_2/{code}` or `/codes.alpha_3/{code}?response_fields_omit=names.translations`):**
   - Consumed by `CountryDetailsScreen` (`src/features/countries/screens/CountryDetailsScreen.tsx`) via `useGetCountryByCodeQuery(route.params.countryCode)`, using only the typed `countryCode` navigation parameter.
   - Omits bulky `names.translations` via `response_fields_omit=names.translations`, preserves RTK Query caching across revisited countries, and normalizes available detail fields (official name, flag URLs & alt description, all capitals, region & subregion, continents, population, area km², coordinates, currencies, languages, time zones, borders, UN/independence status, optional coat of arms, and maps links) into `CountryDetails` with safe UI fallbacks whenever optional fields are omitted by v5 payloads.

### Smart Search Strategy
- Because `getAllCountries` caches the complete `CountrySummary[]` dataset in RTK Query, **Smart Search** (`useDebounce` at `300 ms` + `useCountriesSearch`) debounces user input and filters the cached summary list locally in combination with selected region filter chips (`All`, `Africa`, `Americas`, `Asia`, `Europe`, `Oceania`)—avoiding redundant API calls on every keystroke.

---

## 3. Error Handling, Normalization & Resilience

All API integrations must handle:
- **Network unavailable / offline errors** with a clear retry action.
- **Non-2xx HTTP responses** (e.g., 400 invalid credentials, 404 country not found, 429 rate limits, 5xx server errors) mapped to user-friendly error messages.
- **Missing optional fields** (e.g., Antarctica or territories lacking capitals, currencies, or border countries) handled via defensive TypeScript types and UI fallbacks (e.g., `"N/A"` or conditional rendering).
- **Empty results** clearly distinguished from loading and error states.
- **Response normalization** inside `src/features/*/api/` mappers so screen components consume clean domain models rather than raw third-party payloads.

See also [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md).

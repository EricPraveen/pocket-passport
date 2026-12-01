# Architecture Decision Records (ADR)

This log documents key technical decisions, rationale, alternatives considered, and open decisions awaiting confirmation before or during implementation.

---

## Recorded Decisions

### D-001 – No Custom Backend in Assignment Scope
- **Status:** Accepted
- **Context:** IN3210 Assignment 2 specifies DummyJSON for authentication and a public API for item discovery.
- **Decision:** Consume DummyJSON and REST Countries directly via an isolated RTK Query API layer; persist favourites locally on-device.
- **Alternatives Considered:** Custom Spring Boot + PostgreSQL backend.
- **Consequence:** Keeps focus strictly on mobile engineering rubric criteria; cloud sync and social features remain deferred post-assignment extensions.

### D-002 – Redux Toolkit + RTK Query for State & API Management
- **Status:** Accepted
- **Context:** Assignment requires Redux Toolkit with RTK Query, thunks, or Redux-Saga, and an explanation of the choice in `README.md`.
- **Decision:** Prefer **RTK Query** for remote API fetching, caching, loading/error states, and refetching; use standard Redux Toolkit slices for client-owned state (auth session state, favourites, optional dark mode).
- **Alternatives Considered:** Async thunks alone, Redux-Saga.
- **Consequence:** Eliminates boilerplate request/cache state while maintaining a single Redux store.

### D-003 – Platform-Secure Token Storage Only
- **Status:** Required / Accepted
- **Context:** Assignment prohibits storing auth tokens in `AsyncStorage` or `MMKV`.
- **Decision:** Store authentication tokens strictly in iOS Keychain / Android Keystore (using `expo-secure-store` if Expo is confirmed, or `react-native-keychain` if bare RN CLI is chosen).
- **Consequence:** Auth credentials remain encrypted at rest and cleanly separated from ordinary app data.

### D-004 – Local Persistence for Favourites
- **Status:** Accepted (library choice pending in D-008)
- **Context:** Favourite countries are non-sensitive user data that must survive app restarts.
- **Decision:** Store persisted favourite country codes locally via `AsyncStorage` or `MMKV` behind a `favouritesStorage` adapter interface.
- **Consequence:** UI and Redux slice remain decoupled from the underlying storage library.

### D-005 – Debounced Local Filtering for Smart Search
- **Status:** Accepted
- **Context:** Index `234163` assigns the **Smart Search** twist (debounced search, filter chips, clear empty state).
- **Decision:** Cache the country summary list in RTK Query and apply debounced (`~300–400 ms`) local filtering combined with region chips via a pure filter utility.
- **Alternatives Considered:** Firing a debounced REST Countries `/name/{name}` network call on every search change.
- **Consequence:** Instant offline-resilient filtering, zero redundant network requests while typing, and straightforward Jest unit testing.

---

## Unresolved / Pending Decisions (To Confirm During Implementation)

### D-006 – Expo vs. Bare React Native CLI
- **Status:** Pending Confirmation (Issue `#2`)
- **Context:** The assignment recommends React Native CLI (as covered in lectures) and explicitly permits Expo. Local environment inspection showed macOS without full Xcode, CocoaPods, or Android SDK installed, making Expo Go / Expo managed workflow strongly advantageous.
- **Proposed Default:** **Expo** (with TypeScript + React Navigation + `expo-secure-store`), unless full local native build tooling is set up before Issue `#2`.
- **Verification Required:** Confirm compatibility of React Navigation, Redux Toolkit, Feather icons, `expo-secure-store`, and chosen favourites storage before initializing.

### D-007 – Exact REST Countries API Version & Field Selection
- **Status:** Pending Verification (Issue `#10`)
- **Context:** REST Countries API versions and `?fields=` requirements can change over time.
- **Action Required:** Verify live official documentation at `https://restcountries.com/` before defining endpoints and `CountrySummary` / `CountryDetails` TypeScript types.

### D-008 – `AsyncStorage` vs. `MMKV` for Favourites Persistence
- **Status:** Pending Confirmation (Issue `#2` / `#13`)
- **Context:** Both are permitted for non-sensitive favourites. `@react-native-async-storage/async-storage` works out of the box in Expo Go without custom native dev builds, whereas `react-native-mmkv` requires native/dev-client builds.
- **Action Required:** Finalize alongside `D-006` (if Expo Go is used, choose `AsyncStorage`).

### D-009 – Form Validation Approach (`react-hook-form` + `zod` vs. Custom Hooks)
- **Status:** Pending Confirmation (Issue `#8` / `#9`)
- **Context:** Both are explicitly permitted by the assignment for Login and Register validation.
- **Action Required:** Choose the cleanest TypeScript-compatible approach when building auth forms.

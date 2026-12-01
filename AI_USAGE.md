# AI Usage Disclosure – Pocket Passport

## 1. Purpose of AI Assistance

This document transparently records how AI coding tools are used during the design and development of **Pocket Passport** for IN3210 – Mobile Applications Development (Assignment 2), in accordance with the assignment's academic integrity guidelines.

## 2. Permitted Areas of AI Assistance

AI tools (such as coding assistants or LLMs) may be used to support:
- Organizing project documentation and task breakdowns.
- Reviewing architectural patterns (e.g., Redux Toolkit / RTK Query setup, typed React Navigation).
- Drafting TypeScript interfaces, boilerplate components, and unit test scaffolding.
- Debugging build, lint, or type errors.

## 3. Developer Responsibilities

The student remains fully accountable for every line of code, configuration, and documentation submitted:
1. **Review & Comprehension:** Inspect and understand all AI-generated output thoroughly; be able to explain every module during the narrated demo walkthrough.
2. **Verification Against Official Sources:** Verify all external API endpoints, query parameters, and response schemas (DummyJSON and REST Countries) against current official documentation rather than trusting AI memory.
3. **Testing & Validation:** Run ESLint, TypeScript checks, automated Jest/Maestro tests, and real device/emulator verification before accepting any AI-assisted change.
4. **Truthful Correction Logging:** Document at least one real instance where an AI suggestion was modified or corrected, explaining why and how the fix was verified. Never fabricate usage or corrections.

---

## 4. AI Usage Log

| Date | Task / Issue | AI Tool | AI Contribution | Developer Review / Verification / Correction |
|---|---|---|---|---|
| 2026-12-01 | `#10` REST Countries API endpoints | Coding Assistant | Drafted REST Countries v5 TypeScript models (`country.types.ts`), defensive normalization helpers (`countryMappers.ts`), RTK Query endpoints (`countriesApi.ts`), and mocked Jest tests | Verified live REST Countries v5 endpoints against official docs (`v3.1` is deprecated), confirmed `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` env loading with no committed secrets, aligned `queryFn` return types with strict `tsc --noEmit`, and ran Jest, ESLint, and TypeScript checks. |
| 2026-12-01 | `#11` Home country discovery list | Coding Assistant | Drafted `CountryCard`, `CountrySearchBar`, `countryListUtils.ts`, `HomeScreen`, and unit/component Jest suites | Refactored `CountryCard` flag error tracking from a `useEffect`-reset boolean to URL-keyed state (`failedImageUrl`) to satisfy React 19 `react-hooks/set-state-in-effect`, aligned `FlatList` `ListHeaderComponent` undefined union with TS, and verified all 13 Jest suites, ESLint, `tsc --noEmit`, and Expo Metro export. |
| 2026-12-02 | `#12` Country Details by country code | Coding Assistant | Drafted `DetailInfoRow`, `countryDetailsUtils.ts`, `CountryDetailsScreen`, `AppScreen` `refreshControl` extension, and unit/component Jest tests | Inspected live REST Countries v5 Canada payload (`assets`, `coordinates`, absence of default `coatOfArms` field), extracted optional `coatOfArmsUrl`/`coordinates` safely in `countryMappers.ts` with fallback UI, differentiated `404` not-found from network errors, and verified 15 Jest suites, ESLint, `tsc --noEmit`, and Expo Metro export. |
| 2026-12-02 | `#13` Persistent favourites with AsyncStorage | Coding Assistant | Installed Expo-compatible `@react-native-async-storage/async-storage`, drafted `favouritesStorage.ts`, `favouritesSlice.ts`, `favouritesSession.ts`, `useFavourites.ts`, `FavouriteButton.tsx`, `FavouritesScreen.tsx`, and 3 Jest suites | Decoupled pure `cca2` normalization into `favouritesUtils.ts` so Redux slice tests do not eagerly initialize native `AsyncStorage` bindings, added rollback-on-write-failure protection, placed `FavouriteButton` as an accessible non-bubbling sibling on `CountryCard`, and verified 18 Jest suites, ESLint, `tsc --noEmit`, and Expo Metro export. |
| 2026-12-02 | `#14` Debounced Smart Search & filter chips | Coding Assistant | Drafted `useDebounce`, `useCountriesSearch`, `RegionFilterChips`, `filterCountriesSmartSearch`, `HomeScreen` integration, and `smartSearch.test.ts` | Kept `useDebounce` pure while restoring empty-input clears immediately in `useCountriesSearch`, searched safely across `commonName`, `officialName`, `capital`, and `region` without mutating cached arrays, added Jest fake-timer tests end-to-end inside `HomeScreen`, and verified 19 Jest suites, ESLint, `tsc --noEmit`, and Expo Metro export. |
| 2026-12-02 | `#15` Core assignment flow test suite | Coding Assistant | Added `test:watch`/`test:coverage` scripts, `collectCoverageFrom` config, and multi-flow integration suite `__tests__/appFlowsIntegration.test.ts` | Replaced unmounted `ReactReduxContext` hook assumption inside `appFlowsIntegration.test.ts` by binding `useGetAllCountriesQuery` / `useGetCountryByCodeQuery` mocks to live `countriesApi.endpoints.*.select()(store.getState())` results + `devVerificationReducer`, then verified 20 suites / 114 tests, coverage (`83.92%` stmts), ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#16` Remembered Dark Mode (Bonus) | Coding Assistant | Extended `colors.ts` & `ThemeProvider.tsx`, created `themeSlice.ts`, `themeStorage.ts`, `themeSession.ts`, `useThemePreference.ts`, `AppShell.tsx`, `ThemeToggleButton.tsx`, made UI primitives/navigators/screens theme-reactive, and wrote `__tests__/themeDarkMode.test.ts` | Removed `themeStorage`/`themeSession` re-exports from `src/theme/index.ts` and added `jest.setup.js` using AsyncStorage's built-in Jest mock so UI/component tests avoid eager native module crashes, converted static stylesheet colors into live `useTheme()` colors across all screens, and verified 21 suites / 121 tests, coverage (`84.91%` stmts), ESLint, `tsc --noEmit`, and Expo export. |

---

## 5. Documented Example of Correcting AI Output

- **Task / Context:** Issue `#10` – REST Countries API integration (`src/features/countries/api/countriesApi.ts`).
- **AI Suggestion / Output:** Legacy assignment guidance referenced `https://restcountries.com/v3.1/all?fields=...`, and an initial `queryFn` helper typed its return as `Promise<QueryReturnValue<CountrySummary[], FetchBaseQueryError, unknown>>`.
- **What Was Changed:** Verified the live endpoint first (`v3.1` returned HTTP `301` → `countries.version_deprecated`), switched to REST Countries v5 (`https://api.restcountries.com/countries/v5`) with `.env` `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` Bearer auth, `response_fields` projection, and `meta.more` pagination, and narrowed the `queryFn` helper return type to `Promise<{ data: CountrySummary[] } | { error: FetchBaseQueryError }>`.
- **Reason for Change:** Legacy `v3.1` is permanently shut down, and RTK Query's `queryFn` `meta` type rejects `unknown` under `tsc --noEmit`.
- **Verification Method:** Live HTTP inspection of `https://restcountries.com/docs/countries` and `rc_live_demo` response shape, plus `npm run typecheck`, `npm run lint`, and `npm test -- --ci`.

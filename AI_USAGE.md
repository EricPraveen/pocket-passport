# AI Usage Disclosure – Pocket Passport

## 1. Purpose of AI Usage

This document provides a transparent academic disclosure of how AI coding tools were used during the planning, implementation, testing, and documentation of **Pocket Passport** for **IN3210 – Mobile Applications Development (Assignment 2)**.

---

## 2. AI Tools Used (Verifiable Project Record)

- **AI Coding Assistants (LLM-based developer assistants):** Used interactively in the development environment during issue-by-issue implementation, test drafting, debugging, and documentation refinement, strictly within the rules defined in [AGENTS.md](AGENTS.md).
- **Automated Dependency / Repository Tooling:** GitHub Dependabot and a repository maintenance Pull Request (`#22`) updated `.github/dependabot.yml` prior to application initialization, as visible in the Git history.

*Note on accuracy:* Specific chat prompts, session transcripts, and exact percentage breakdowns of AI-written vs. manually written characters were not automatically metered and are intentionally **not fabricated** here. Structured per-issue logging began during API/feature development (`#10` onward) alongside earlier planning/foundation work (`#1`–`#9`).

---

## 3. Areas Where AI Assistance Was Received

AI assistance was used cleanly as a productivity and review aid across the following areas:
1. **Understanding Technical Concepts:** Clarifying REST Countries v5 vs. legacy `v3.1` differences, React Navigation composite TypeScript types, and Redux Toolkit / RTK Query `injectEndpoints` multi-origin behavior.
2. **Planning & Task Breakdown:** Structuring phased task trackers (`TASKS.md`), acceptance checklists, and architectural decision templates (`docs/DECISIONS.md`).
3. **Architecture & Code Suggestions:** Drafting TypeScript interfaces, defensive data mappers, Redux slices, storage adapters (`SecureStore` and `AsyncStorage`), `AppShell`, and reusable UI primitives (`src/components/ui/`).
4. **Debugging & Error Investigation:** Investigating React 19 ESLint hook rules (`react-hooks/set-state-in-effect`), strict `tsc --noEmit` RTK Query `queryFn` return-type errors, and Jest native-module initialization issues with `AsyncStorage`.
5. **UI/UX & Accessibility Improvements:** Reviewing Light/Dark theme contrast palettes, accessibility labels/roles (`accessibilityRole="switch"`), and minimum $\ge 48\text{ dp}$ touch targets across interactive controls.
6. **Automated Test Suggestions:** Scaffolding Jest unit, component, and multi-flow integration suites (`__tests__/*.test.ts`), including fake-timer debounced Smart Search tests and storage rollback tests.
7. **Documentation Preparation & Refinement:** Organizing `README.md`, `docs/ARCHITECTURE.md`, `docs/API_INTEGRATION.md`, `docs/TEST_PLAN.md`, `docs/ASSIGNMENT_SUBMISSION_GUIDE.md`, and cross-document consistency alignment (`#17`).

---

## 4. Developer Responsibilities

The student developer retained ownership and accountability for all code, architectural choices, security boundaries, and academic deliverables:
1. **Inspection & Adaptation:** AI-generated suggestions were reviewed, edited, and integrated selectively—never copied uncritically.
2. **Official Source Verification:** External API endpoints, headers, query parameters, and response fields (DummyJSON and REST Countries v5) were verified against official live documentation before integration.
3. **Security Guardrails:** Verified that auth tokens remain strictly in `Expo SecureStore` (never `AsyncStorage`, Redux state, or logs), `.env` secrets remain untracked, and test credentials stay synthetic.
4. **Independent Verification:** Every feature and documentation update required local validation (`tsc --noEmit`, `expo lint .`, Jest suites, Expo Metro bundle export) alongside GitHub CI and security scanning checks, while live device walkthroughs, screenshot capture, and the narrated demo remain developer-executed responsibilities.

---

## 5. Verification Approach & Recorded AI Usage Log

### Recorded Issue-Level Log (`#10`–`#17`)

*(Issues `#1`–`#9` also received interactive AI coding/planning assistance for initial docs, Expo TypeScript setup, theme primitives, Redux/RTK Query base wiring, navigation types, `SecureStore` adapter, and DummyJSON login/registration before structured table entries were added starting at `#10`.)*

| Date | Task / Issue | Tool | AI Assistance Received | Developer Review, Adaptation & Verification |
|---|---|---|---|---|
| 2026-12-01 | `#10` REST Countries API endpoints | AI Coding Assistant | Drafted REST Countries v5 TypeScript models (`country.types.ts`), normalization helpers (`countryMappers.ts`), RTK Query endpoints (`countriesApi.ts`), and mocked Jest tests | Verified live REST Countries v5 docs (`v3.1` deprecation confirmed), enforced `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` env loading with no committed secrets, corrected strict `queryFn` return typing for `tsc --noEmit`, and ran Jest, ESLint, and TypeScript checks. |
| 2026-12-01 | `#11` Home country discovery list | AI Coding Assistant | Drafted `CountryCard`, `CountrySearchBar`, `countryListUtils.ts`, `HomeScreen`, and Jest component/unit tests | Replaced a `useEffect`-reset flag error boolean in `CountryCard` with URL-keyed state (`failedImageUrl`) to satisfy React 19 ESLint hook rules, aligned `FlatList` header typing, and ran 13 Jest suites, ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#12` Country Details by country code | AI Coding Assistant | Drafted `DetailInfoRow`, `countryDetailsUtils.ts`, `CountryDetailsScreen`, `AppScreen` `refreshControl` prop, and Jest tests | Verified live REST Countries v5 detail schema (`assets`, `coordinates`, absence of default `coatOfArms`), guarded optional `coatOfArmsUrl`/`coordinates` in `countryMappers.ts`, differentiated `404` vs. network errors, and ran 15 Jest suites, ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#13` Persistent favourites with AsyncStorage | AI Coding Assistant | Installed `@react-native-async-storage/async-storage`, drafted `favouritesStorage.ts`, `favouritesSlice.ts`, `favouritesSession.ts`, `useFavourites.ts`, `FavouriteButton.tsx`, `FavouritesScreen.tsx`, and 3 Jest suites | Decoupled pure `cca2` normalization into `favouritesUtils.ts` so reducer tests avoid eager native `AsyncStorage` imports, added rollback-on-write-failure protection, wired accessible card favourite toggles cleanly, and ran 18 Jest suites, ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#14` Debounced Smart Search & filter chips | AI Coding Assistant | Drafted `useDebounce`, `useCountriesSearch`, `RegionFilterChips`, `filterCountriesSmartSearch`, `HomeScreen` wiring, and `smartSearch.test.ts` | Preserved pure `useDebounce` while restoring unfiltered results immediately when cleared in `useCountriesSearch`, filtered across `commonName`, `officialName`, `capital`, and `region` without mutating cached arrays, added fake-timer tests, and ran 19 Jest suites, ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#15` Core assignment flow test suite | AI Coding Assistant | Added `test:watch` / `test:coverage` scripts, `collectCoverageFrom` config, and multi-flow integration suite `__tests__/appFlowsIntegration.test.ts` | Replaced unmounted `ReactReduxContext` hook assumptions with Redux-selector-backed RTK Query hook mocks in tests, verified 20 suites / 114 tests (`83.92%` statements), ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#16` Remembered Dark Mode (Bonus) | AI Coding Assistant | Extended `colors.ts` & `ThemeProvider.tsx`, drafted `themeSlice.ts`, `themeStorage.ts`, `themeSession.ts`, `useThemePreference.ts`, `AppShell.tsx`, `ThemeToggleButton.tsx`, updated screens/primitives, and drafted `__tests__/themeDarkMode.test.ts` | Kept `src/theme/index.ts` free of AsyncStorage re-exports and configured `jest.setup.js` using AsyncStorage's Jest mock to prevent native module crashes in component tests, checked high-contrast dark tokens, and verified 21 suites / 121 tests (`84.91%` statements), ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-02 | `#17` Finalize README, AI disclosure & submission guide | AI Coding Assistant | Drafted finalized `README.md`, restructured `AI_USAGE.md`, authored `docs/ASSIGNMENT_SUBMISSION_GUIDE.md`, and aligned status docs | Audited every file path, dependency version, script name, and implementation claim against the live repository so pending submission items (screenshots, device walkthrough, demo video) are stated transparently without overclaiming. |
| 2026-12-04 | `EXT-01` Completed Countries tracking (`feat/visited-countries-tracking`) | AI Coding Assistant | Drafted `src/features/completed/` (slice, AsyncStorage adapter, session rollback helpers, hook, `CompletedCountryAction`, `RemoveCompletedButton`, `CompletedCountryByCodeCard`, `CompletedCountriesScreen`), `ConfirmDialog` (`Modal`), `CompletedTab`, and 3 Jest suites | Reused `favouritesUtils` normalization/resolution and existing `useGetCountryByCodeQuery` fallback without duplicating endpoints or modifying Favourites/auth logic, replaced `StyleSheet.absoluteFillObject` for React Native 0.88 TS compatibility, verified hook order & Light/Dark modal styling, and passed 24 suites / 132 tests (`84.06%` stmts), ESLint, `tsc --noEmit`, and Expo export. |
| 2026-12-04 | Travel UI redesign (`design/pocket-passport-travel-ui`) | AI Coding Assistant | Updated theme palettes (`colors.ts`, `typography.ts`, `shadows.ts`), shared UI primitives (`AppButton`, `AppCard`, `AppInput`, `AppEmptyState`, `ThemeToggleButton`), `CountryCard` hero showcase layout, `CountrySearchBar`, `RegionFilterChips`, `HomeScreen`, `CountryDetailsScreen`, `DetailInfoRow`, `FavouriteButton`, `FavouritesScreen`, `CompletedCountriesScreen`, `BottomTabNavigator`, `LoginScreen`, and `RegisterScreen` | Adjusted warm cream/deep-teal/golden-orange tokens for WCAG contrast across Light and Dark modes, replaced invalid `AppText` variant usage caught by `tsc --noEmit`, preserved single-`Pressable` sibling card structure so all 24 Jest suites (132 tests) pass untouched, and verified Expo export. |

### Documented Example of Correcting AI Output

- **Task / Context:** Issue `#10` – REST Countries API integration (`src/features/countries/api/countriesApi.ts`).
- **Initial AI Suggestion:** Referenced legacy `https://restcountries.com/v3.1/all?fields=...` from outdated training knowledge, and typed a helper `queryFn` return using `Promise<QueryReturnValue<CountrySummary[], FetchBaseQueryError, unknown>>`.
- **Developer Correction:** Tested the live REST Countries endpoint first (`v3.1` returned HTTP `301` → `countries.version_deprecated`), migrated the integration to **REST Countries v5** (`https://api.restcountries.com/countries/v5`) with `.env` `EXPO_PUBLIC_REST_COUNTRIES_API_KEY` Bearer auth, `response_fields` projection, and `meta.more` pagination, and narrowed the `queryFn` helper return type to `Promise<{ data: CountrySummary[] } | { error: FetchBaseQueryError }>`.
- **Reason for Change:** Legacy `v3.1` is permanently deprecated/shut down, and strict TypeScript rejected `unknown` as the RTK Query `meta` type under `tsc --noEmit`.
- **Verification Method:** Verified live `https://restcountries.com/docs/countries` payload behavior alongside `npm run typecheck`, `npm run lint`, and `npm test -- --ci`.

---

## 6. Declaration of Responsible AI Use

All code, tests, architectural decisions, and documentation in the **Pocket Passport** repository have been reviewed, tested against project quality gates, and understood by the student developer. Any AI-generated code or documentation was treated strictly as assistive input—validated against official API documentation, automated checks, and repository rules rather than accepted blindly—and no unverified features, screenshots, or test results have been claimed.

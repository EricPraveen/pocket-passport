# Instructions for AI Coding Agents and Developers

You are working on **Pocket Passport**, an IN3210 – Mobile Applications Development (Assignment 2) React Native project.

## 1. Project Overview & Scope Authority

1. Read [README.md](README.md), [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [TASKS.md](TASKS.md), and relevant documents under `docs/` before making any code changes.
2. The assignment specification (`IN3210_Assignment_2_React_Native.pdf`) is the highest authority. Do not invent requirements or silently drop mandatory ones.
3. **Assignment Mapping (Index `234163`):**
   - Last digit `3`: **Travel & Countries** domain.
   - Second-last digit `6`: **Smart Search** twist.
4. **No Custom Backend:** Do not add a Spring Boot backend, PostgreSQL database, cloud sync, social feeds, or community reviews/likes to the assignment scope.
5. **Keep Optional Work Separate:** Do not implement optional bonus features or post-assignment ideas ahead of mandatory assignment requirements.

## 2. Core Technical Constraints

1. **TypeScript-First Development:** Use strict TypeScript across all application code (`src/` and `__tests__/`). Avoid `any`; type all API payloads, Redux state, component props, and navigation route parameters.
2. **React Native & Expo Conventions:** Prefer **Expo** unless a documented technical decision in [docs/DECISIONS.md](docs/DECISIONS.md) justifies bare React Native CLI. Verify Expo SDK/native compatibility before installing any dependency.
3. **State Management:** Use **Redux Toolkit** with **RTK Query** for API requests, caching, and request lifecycles unless a documented decision justifies thunks or Redux-Saga. Use Redux slices for client-owned state (e.g., favourites, session metadata, persisted theme preference).
4. **API Integration:**
   - Use **DummyJSON** for authentication and simulated registration (`POST /users/add`).
   - Use **REST Countries** for country discovery and country details.
   - Verify live official API documentation before relying on endpoint paths, query parameters, or response shapes. Never fabricate response fields.
5. **Secure Authentication Practices:**
   - Store auth tokens exclusively in platform-secure Keychain/Keystore storage (e.g., **Expo SecureStore** when using Expo).
   - **Never** store auth tokens in `AsyncStorage` or `MMKV`.
   - Never hardcode credentials, API secrets, or demo passwords in source control, and never log tokens or passwords.
   - Clear the secure token and session state cleanly on logout.
6. **Favourites Persistence:** Use `AsyncStorage` or `MMKV` solely for non-sensitive persisted favourites (e.g., country codes) and optional non-sensitive preferences.
7. **Smart Search Implementation:** Implement Smart Search using debounced local filtering on loaded/cached country data (or debounced query handling) rather than triggering filtering or API calls on every keystroke. Include region filter chips and a clear empty state with reset support.
8. **Typed Navigation & Details Boundary:**
   - Use React Navigation (or Expo Router) with strictly typed route params.
   - Keep unauthenticated (`Auth`) and authenticated (`Main`) flows separate.
   - Country Details must receive only a country identifier/code (`cca3`/`cca2`) via route params and fetch/load its own data—never pass the entire country object in route params.
9. **Minimal Dependencies:** Do not introduce unnecessary libraries, architectural layers, or boilerplate.

## 3. Architecture, Naming & UI Conventions

- **Feature-Based Structure:** Organize code by domain under `src/features/` (`auth`, `countries`, `favourites`), keeping UI components, hooks, API definitions, state, validation, and storage adapters cleanly separated. See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md).
- **Component Reusability:** Place shared, domain-agnostic UI primitives (`LoadingState`, `ErrorState`, `EmptyState`, buttons, inputs) in `src/components/` rather than duplicating UI logic across screens.
- **Naming Conventions:**
  - Components & Screens: `PascalCase` (e.g., `CountryCard.tsx`, `CountryDetailsScreen.tsx`).
  - Hooks: `camelCase` prefixed with `use` (e.g., `useDebounce.ts`, `useCountriesSearch.ts`).
  - Utilities, services & slices: `camelCase` (e.g., `secureTokenStorage.ts`, `favouritesSlice.ts`).
  - Types/Interfaces: `PascalCase` without `I`-prefixes (e.g., `CountrySummary`, `AuthSession`).
- **Error Handling & UI States:** Handle `loading`, `error` (with a retry action), `empty`, and `success` states explicitly on data-driven screens. Guard against missing optional API fields (e.g., countries without a capital or coat of arms).
- **Styling & Accessibility:**
  - Centralize colours, spacing, and typography in `src/theme/`.
  - Use **Feather icons** consistently for all icons.
  - Ensure responsive layouts across screen sizes and interactive touch targets of at least **48 dp / 44 pt**.

## 4. Code Quality & Testing Expectations

- ESLint must pass with **zero errors**, and TypeScript (`tsc --noEmit`) must pass cleanly.
- Write clean, decoupled, testable pure functions for validation, API normalization, Smart Search filtering/debouncing, and favourites state updates.
- Maintain at least three meaningful automated tests using Jest (and/or Maestro) covering core flows. See [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## 5. Implementation & Git Workflow

1. **Work One Issue at a Time:** Pick one task/GitHub issue from [TASKS.md](TASKS.md). Do not implement unrelated features or the entire app in one pass.
2. **Inspect Before Editing:** Read existing code, types, and docs before modifying files.
3. **Verify Before Claiming Success:** Run available lint, typecheck, and tests after changes. Never mark a task complete or claim a check passed unless you ran it and observed it pass.
4. **Update Documentation:** Keep [TASKS.md](TASKS.md), [docs/PROGRESS.md](docs/PROGRESS.md), [docs/DECISIONS.md](docs/DECISIONS.md), and [AI_USAGE.md](AI_USAGE.md) accurate after each completed task.
5. **Git Discipline:**
   - Work on a dedicated feature branch (never commit or push directly to `main`).
   - Use small, feature-focused Conventional Commits (see [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md)).
   - Never commit `.env` files, build artefacts, keystores, or secrets.
   - Never rewrite history or force-push unless explicitly instructed.

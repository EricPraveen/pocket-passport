# Pocket Passport

**Your world, in your pocket.**

Pocket Passport is a cross-platform React Native mobile discovery app built for **IN3210 – Mobile Applications Development (Assignment 2)**. It enables users to authenticate securely, browse countries from a public API, inspect detailed country profiles, save personal favourites across sessions, and filter destinations efficiently with **Smart Search**.

> **Current Development Status:** **Core application features, automated test suite, and optional Dark Mode bonus complete (`#1`–`#16`).** Expo TypeScript app, light & dark theme system with remembered `AsyncStorage` preference (`#16` optional bonus), UI primitives, Redux Toolkit + RTK Query, typed React Navigation, Expo SecureStore token storage, DummyJSON login/session restoration, validated Login & simulated Registration (`POST /users/add`), typed REST Countries v5 discovery/details, `AsyncStorage`-backed persistent Favourites, 300ms debounced Smart Search with region filter chips, and `21` Jest suites (`121` tests) are implemented. Device QA walkthrough and final submission packaging (`#17`) remain.

---

## Problem Statement & Purpose

Travellers, students, and geography enthusiasts often need a lightweight mobile companion to explore essential country information—such as capitals, regions, populations, currencies, and languages—and keep a personal shortlist of destinations without bloated travel-booking workflows. Pocket Passport provides a focused, responsive country-discovery experience backed by clean client-side state management, secure credential handling, and fast local search filtering.

## Assignment Identity

- **Module:** IN3210 – Mobile Applications Development
- **Assessment:** Assignment 2 – Build Your Own Discovery App
- **Index Number:** `234163`
  - **Last digit (`3`):** **Travel & Countries** domain
  - **Second-last digit (`6`):** **Smart Search** twist
- **Deadline:** 13 December 2026, 11:59 PM

---

## Core Assignment Features (Planned)

1. **Authentication & Validation**
   - Login and simulated registration (`POST /users/add`) integrated with DummyJSON.
   - Client-side form validation with field-level feedback.
   - Secure auth token persistence using platform-secure Keychain/Keystore storage (never `AsyncStorage` or `MMKV`).
   - Authenticated user identity shown in the header/profile and clean session logout.
2. **Typed Navigation**
   - React Navigation separating unauthenticated (`Auth`) and authenticated (`Main`) flows.
   - Bottom tabs including **Home** and **Favourites** (at minimum).
   - **Home → Details** stack passing only a typed country identifier/code.
3. **Country Discovery & Details**
   - Country list cards displaying flag, common name, capital, and region.
   - Explicit loading, error-with-retry, and empty states.
   - Country Details screen fetching its own country data by country code and handling optional fields gracefully.
4. **Favourites & Local Persistence**
   - Add/remove favourite countries from both the country list and Details screen.
   - Dedicated Favourites tab persisted across app restarts via `AsyncStorage` or `MMKV`.
5. **Smart Search (Assigned Twist)**
   - Debounced search input (preventing filtering or API requests on every keystroke).
   - Region filter chips combined cleanly with text search.
   - Clear empty state and reset control when no countries match.
6. **UI, Quality & Testing**
   - TypeScript throughout, feature-based architecture, centralized theme tokens, Feather icons, and responsive touch targets ($\ge 48\text{ dp}$ / $44\text{ pt}$).
   - Zero ESLint errors and at least three meaningful automated tests (Jest and/or Maestro).

---

## Planned Technology Stack

| Layer | Planned Technology | Purpose / Notes |
|---|---|---|
| Mobile Framework | React Native with **Expo** (preferred) | Cross-platform UI and managed native tooling; see [DECISIONS.md](docs/DECISIONS.md) |
| Language | TypeScript | Strict static typing across screens, API models, state, and navigation |
| State & API | Redux Toolkit + RTK Query | Centralized async request lifecycle, caching, and client state |
| Navigation | React Navigation | Typed Auth stack, Bottom Tabs, and Home → Details stack |
| Authentication API | DummyJSON Auth API | Login and simulated registration (`POST /users/add`) |
| Country Data API | REST Countries API | Public country summary and detail data |
| Secure Token Storage | Expo SecureStore (`Keychain` / `Keystore`) | Encrypted storage strictly for authentication tokens |
| Favourites Persistence | `AsyncStorage` or `MMKV` | Non-sensitive local persistence for favourite country codes |
| Icons & Styling | Feather Icons + Centralized Theme Tokens | Consistent colours, spacing, and typography |
| Testing & Quality | Jest (and optionally Maestro), ESLint | Unit/integration testing and static code checks |

> **Scope Boundary:** No custom backend server (e.g., Spring Boot or PostgreSQL) is required or included for the assignment phase.

---

## External APIs

- **DummyJSON (`https://dummyjson.com/docs/auth`):** Provides demo authentication and simulated user registration. Used strictly as the assignment auth provider; tokens are stored in platform-secure storage.
- **REST Countries v5 (`https://restcountries.com/docs/countries`):** Public REST API (`https://api.restcountries.com/countries/v5`) providing country flags, names, capitals, regions, populations, currencies, languages, and borders via an API key supplied in local `.env` (`EXPO_PUBLIC_REST_COUNTRIES_API_KEY`).

See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for integration boundaries and verification guidelines.

---

## Project Documentation

| Document | Description |
|---|---|
| [AGENTS.md](AGENTS.md) | Coding standards, architecture guardrails, and workflow rules for AI agents and developers |
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | Full product context, user flows, functional/non-functional requirements, and scope boundaries |
| [TASKS.md](TASKS.md) | Phase-by-phase implementation tracker mapped to GitHub issues |
| [AI_USAGE.md](AI_USAGE.md) | Responsible AI disclosure, review obligations, and usage log |
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Requirements traceability matrix (mandatory vs. optional bonus) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | High-level system architecture, layer separation, and state ownership |
| [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) | Feature-based directory layout for `src/` and tests |
| [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) | DummyJSON and REST Countries integration rules and error handling |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Architectural Decision Records (ADRs) and unresolved technical choices |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Chronological log of project milestones and verified checks |
| [docs/TEST_PLAN.md](docs/TEST_PLAN.md) | Unit, component, and E2E testing strategy |
| [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) | Branching, Conventional Commits, PR workflow, and `main` protection rules |
| [docs/ASSIGNMENT_CHECKLIST.md](docs/ASSIGNMENT_CHECKLIST.md) | Pre-submission verification checklist for code, docs, screenshots, and demo video |

---

## Setup Instructions

### Prerequisites
- **Node.js:** v20 LTS or newer (verified locally on Node.js `v26.8.1` and npm `11.19.0`)
- **Expo Go** on a physical iOS or Android device (or local iOS Simulator / Android Emulator if Xcode / Android Studio are installed)

### Installation
```bash
npm install
cp .env.example .env
# Add your REST Countries v5 key to .env as EXPO_PUBLIC_REST_COUNTRIES_API_KEY=...
```

### Starting the Development Server
```bash
npm start
```
Platform-specific launch commands:
```bash
npm run android   # Start Metro and target Android
npm run ios       # Start Metro and target iOS
npm run web       # Start Metro and target Web
```

### Available Development Scripts
| Script | Command | Purpose |
|---|---|---|
| `npm start` | `expo start` | Start the Expo Metro development server |
| `npm run android` | `expo start --android` | Open on connected Android device/emulator |
| `npm run ios` | `expo start --ios` | Open on iOS Simulator |
| `npm run web` | `expo start --web` | Open in web browser |
| `npm run lint` | `expo lint .` | Run Expo ESLint checks across project files |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type checking |
| `npm test` | `jest` | Run Jest automated unit & integration test suites (`20` suites, `114` tests) |
| `npm run test:watch` | `jest --watch` | Run Jest tests interactively during development |
| `npm run test:coverage` | `jest --coverage` | Run Jest tests with coverage reporting across `src/` |

### Current Project Structure
```text
pocket-passport/
├── assets/                 # App icon, adaptive icons, splash, favicon, screenshots/
├── docs/                   # Architecture, API, decisions, progress, and QA docs
├── src/
│   ├── app/                # InitialScreen.tsx and root app wrappers
│   ├── api/                # Future RTK Query base API
│   ├── components/         # Future reusable UI primitives
│   ├── constants/          # Shared constants
│   ├── features/           # Feature modules (auth, countries, favourites)
│   ├── hooks/              # Shared custom hooks
│   ├── navigation/         # Future typed React Navigation setup
│   ├── services/           # Future storage adapters
│   ├── store/              # Future Redux store
│   ├── theme/              # Future theme tokens
│   ├── types/              # Shared TypeScript definitions
│   └── utils/              # Pure utility helpers
├── App.tsx                 # Expo root component
├── index.ts                # Expo entry point registering App
├── app.json                # Expo configuration (Pocket Passport / pocket-passport)
├── eslint.config.js        # Expo ESLint flat configuration
├── tsconfig.json           # Strict TypeScript configuration extending expo/tsconfig.base
└── package.json            # Dependencies and development scripts
```

See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for the full target layout.

## Architecture Overview & Key Decisions *(Pending Implementation)*

- See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the planned architecture.
- See [docs/DECISIONS.md](docs/DECISIONS.md) for recorded and pending decisions; final "Key decisions" (at least three explained in the developer's own words) will be summarized here upon implementation.

## Screenshots & Demo Video *(Pending Implementation)*

Genuine screenshots (`login.png`, `home.png`, `details.png`, `favourites.png`, `smart-search.png`) will be stored in `assets/screenshots/` and embedded here once features are implemented, alongside the final narrated demo video ($\le 3$ minutes).

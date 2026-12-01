# Pocket Passport

**Your world, in your pocket.**

Pocket Passport is a cross-platform React Native mobile discovery app built for **IN3210 – Mobile Applications Development (Assignment 2)**. It enables users to authenticate securely, browse countries from a public API, inspect detailed country profiles, save personal favourites across sessions, and filter destinations efficiently with **Smart Search**.

> **Current Development Status:** **Documentation and planning phase only.** The React Native/Expo runtime has not been initialized yet, and no application screens, state logic, or API integrations have been implemented.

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
- **REST Countries (`https://restcountries.com/`):** Public REST API providing country flags, names, capitals, regions, populations, currencies, languages, and borders.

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

## Setup Instructions *(Pending Implementation)*

Setup commands and environment instructions will be added here once the React Native/Expo project is initialized (tracked under Issue `#2` in [TASKS.md](TASKS.md)).

## Architecture Overview & Key Decisions *(Pending Implementation)*

- See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the planned architecture.
- See [docs/DECISIONS.md](docs/DECISIONS.md) for recorded and pending decisions; final "Key decisions" (at least three explained in the developer's own words) will be summarized here upon implementation.

## Screenshots & Demo Video *(Pending Implementation)*

Genuine screenshots (`login.png`, `home.png`, `details.png`, `favourites.png`, `smart-search.png`) will be stored in `assets/screenshots/` and embedded here once features are implemented, alongside the final narrated demo video ($\le 3$ minutes).

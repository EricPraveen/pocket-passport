# Folder Structure

Feature-based project layout for **Pocket Passport** reflecting the implemented repository structure (`#1`–`#17`).

```text
pocket-passport/
├── .github/
│   ├── workflows/                 # CI Pipeline & Security/Secret Scanning workflows
│   └── dependabot.yml
├── __tests__/                     # 21 Jest unit, component & multi-flow integration suites
├── assets/
│   ├── fonts/                     # Placeholder (.gitkeep)
│   ├── images/                    # Placeholder (.gitkeep)
│   └── screenshots/               # Target directory for submission screenshots (pending capture)
├── docs/                          # Architecture, API, ADR, test plan, progress & submission docs
├── src/
│   ├── api/                       # Placeholder (.gitkeep)
│   ├── app/
│   │   ├── providers/
│   │   │   └── ReduxProvider.tsx  # React Redux Provider wrapping the root store
│   │   ├── AppShell.tsx           # Startup theme gate, StatusBar & NavigationContainer shell
│   │   └── InitialScreen.tsx      # Legacy setup verification screen retained in repository
│   ├── components/
│   │   └── ui/                    # Theme-reactive UI primitives + ThemeToggleButton
│   │       ├── AppButton.tsx
│   │       ├── AppCard.tsx
│   │       ├── AppDivider.tsx
│   │       ├── AppEmptyState.tsx
│   │       ├── AppErrorState.tsx
│   │       ├── AppIcon.tsx
│   │       ├── AppInput.tsx
│   │       ├── AppLoader.tsx
│   │       ├── AppScreen.tsx
│   │       ├── AppText.tsx
│   │       ├── ConfirmDialog.tsx
│   │       ├── PersistenceErrorBanner.tsx
│   │       ├── ThemeToggleButton.tsx
│   │       └── index.ts
│   ├── constants/                 # Placeholder (.gitkeep)
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/               # DummyJSON RTK Query endpoints (authApi.ts)
│   │   │   ├── components/        # Placeholder (.gitkeep)
│   │   │   ├── hooks/             # useAuth.ts
│   │   │   ├── screens/           # LoginScreen, RegisterScreen
│   │   │   ├── services/          # authSession.ts (login, restore, logout, register)
│   │   │   ├── state/             # authSlice.ts (status, non-sensitive user)
│   │   │   ├── types/             # auth.types.ts
│   │   │   └── validation/        # loginValidation.ts & registerValidation.ts
│   │   ├── completed/
│   │   │   ├── components/        # CompletedCountryAction, RemoveCompletedButton, CompletedCountryByCodeCard
│   │   │   ├── hooks/             # useCompletedCountries.ts
│   │   │   ├── screens/           # CompletedCountriesScreen
│   │   │   ├── services/          # completedSession.ts (startup restore & rollback sync)
│   │   │   ├── state/             # completedSlice.ts
│   │   │   ├── storage/           # completedStorage.ts (AsyncStorage adapter)
│   │   │   ├── types/             # completed.types.ts
│   │   │   └── utils/             # completedUtils.ts (code normalization, resolver & count label)
│   │   ├── countries/
│   │   │   ├── api/               # countriesApi.ts (REST Countries v5 RTK Query endpoints)
│   │   │   ├── components/        # CountryCard, CountrySearchBar, DetailInfoRow, RegionFilterChips
│   │   │   ├── hooks/             # useCountriesSearch.ts
│   │   │   ├── screens/           # HomeScreen, CountryDetailsScreen
│   │   │   ├── types/             # country.types.ts (RestCountryV5, CountrySummary, CountryDetails)
│   │   │   └── utils/             # countryMappers.ts, countryListUtils.ts, countryDetailsUtils.ts
│   │   └── favourites/
│   │       ├── components/        # FavouriteButton, FavouritesErrorBanner
│   │       ├── hooks/             # useFavourites.ts
│   │       ├── screens/           # FavouritesScreen
│   │       ├── services/          # favouritesSession.ts (startup restore & rollback sync)
│   │       ├── state/             # favouritesSlice.ts
│   │       ├── storage/           # favouritesStorage.ts (AsyncStorage adapter)
│   │       ├── types/             # favourite.types.ts
│   │       └── utils/             # favouritesUtils.ts (code normalization & resolver)
│   ├── hooks/
│   │   └── useDebounce.ts         # Reusable 300ms debounce hook for Smart Search
│   ├── navigation/
│   │   ├── types/
│   │   │   └── navigation.types.ts # Typed param lists & composite screen props
│   │   ├── stacks/
│   │   │   ├── AuthStack.tsx       # Login <-> Register stack
│   │   │   ├── HomeStack.tsx       # Home -> CountryDetails stack
│   │   │   └── MainStack.tsx       # Authenticated root stack wrapping MainTabs
│   │   ├── tabs/
│   │   │   └── BottomTabNavigator.tsx # HomeTab, FavouritesTab & CompletedTab
│   │   └── RootNavigator.tsx       # Redux auth-state gate (initializing/auth/main)
│   ├── services/
│   │   ├── api/
│   │   │   └── baseApi.ts         # Shared RTK Query baseApi (injectEndpoints target)
│   │   └── storage/
│   │       ├── secureStorage.ts   # Expo SecureStore token adapter (Keychain/Keystore)
│   │       ├── storageKeys.ts     # Centralized secure storage keys
│   │       └── index.ts           # Public secure storage exports
│   ├── store/
│   │   ├── index.ts               # Redux Toolkit store (baseApi, auth, favourites, theme, devVerification)
│   │   ├── hooks.ts               # Typed useAppDispatch, useAppSelector, useAppStore
│   │   └── devVerificationSlice.ts # Early Redux smoke-check slice retained in store
│   ├── theme/
│   │   ├── colors.ts              # Light & dark semantic color tokens
│   │   ├── radius.ts
│   │   ├── shadows.ts
│   │   ├── spacing.ts
│   │   ├── typography.ts
│   │   ├── themeSlice.ts          # Redux theme mode & initialization state
│   │   ├── themeStorage.ts        # AsyncStorage light/dark preference adapter
│   │   ├── themeSession.ts        # Startup restore & toggle persistence helpers
│   │   ├── useThemePreference.ts  # Theme toggle hook
│   │   ├── ThemeProvider.tsx      # Dynamic theme context & useTheme() hook
│   │   └── index.ts               # Public pure theme token/provider exports
│   ├── types/                     # Placeholder (.gitkeep)
│   └── utils/                     # Placeholder (.gitkeep)
├── .env.example                   # Template for REST Countries v5 env variables
├── AGENTS.md
├── AI_USAGE.md
├── App.tsx
├── PROJECT_CONTEXT.md
├── README.md
├── TASKS.md
├── app.json
├── eslint.config.js
├── jest.config.js
├── jest.setup.js                  # AsyncStorage Jest mock bootstrap
├── package.json
└── tsconfig.json
```

## Structural Guidelines

- **Feature Isolation:** Auth, country discovery/search, and favourites logic remain separated inside their `src/features/*` modules.
- **No Cross-Feature Tight Coupling:** Features communicate through Redux state, typed navigation params, or shared primitives in `src/components/ui/`.
- **Co-Located or Mirrored Tests:** Automated unit, component, and integration tests live in `__tests__/*.test.ts`.

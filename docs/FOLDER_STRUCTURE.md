# Folder Structure

Target feature-based project layout for **Pocket Passport** once the React Native/Expo project is initialized (tracked in Issue `#2`).

```text
pocket-passport/
├── .github/
│   ├── workflows/                 # CI & security checks (if configured)
│   └── dependabot.yml
├── __tests__/                     # Shared/integration Jest tests (unit tests may also sit beside features)
├── assets/
│   ├── fonts/
│   ├── images/
│   └── screenshots/               # Required submission screenshots
├── docs/                          # Project planning, architecture, API, and QA documentation
├── src/
│   ├── app/
│   │   ├── providers/
│   │   │   └── ReduxProvider.tsx  # React Redux Provider wrapping the root store
│   │   ├── InitialScreen.tsx      # Temporary design-system & Redux verification screen
│   │   ├── AppProviders.tsx       # Future unified providers composition
│   │   └── RootNavigator.tsx      # Future AuthNavigator vs MainTabNavigator switcher
│   ├── api/
│   │   ├── baseApi.ts             # RTK Query createApi configuration
│   │   └── apiTags.ts             # Cache tag constants
│   ├── components/
│   │   └── ui/                    # Reusable, domain-agnostic UI primitives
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
│   │       └── index.ts
│   ├── constants/                 # Shared application constants
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/               # DummyJSON RTK Query endpoints (authApi.ts)
│   │   │   ├── components/
│   │   │   ├── hooks/             # useAuth.ts
│   │   │   ├── screens/           # LoginScreen, RegisterScreen
│   │   │   ├── services/          # authSession.ts (login, restore, logout)
│   │   │   ├── state/             # authSlice.ts (status, non-sensitive user)
│   │   │   ├── types/             # auth.types.ts
│   │   │   └── validation/        # loginValidation.ts & registerValidation.ts
│   │   ├── countries/
│   │   │   ├── api/               # countriesApi.ts (REST Countries v5 RTK Query endpoints)
│   │   │   ├── components/        # CountryCard, CountrySearchBar, DetailInfoRow, RegionFilterChips
│   │   │   ├── hooks/             # useCountriesSearch
│   │   │   ├── screens/           # HomeScreen, CountryDetailsScreen
│   │   │   ├── types/             # country.types.ts (RestCountryV5, CountrySummary, CountryDetails)
│   │   │   └── utils/             # countryMappers.ts, countryListUtils.ts, countryDetailsUtils.ts
│   │   └── favourites/
│   │       ├── components/        # FavouriteButton, FavouritesErrorBanner
│   │       ├── hooks/             # useFavourites
│   │       ├── screens/           # FavouritesScreen
│   │       ├── services/          # favouritesSession.ts (startup restore & rollback sync)
│   │       ├── state/             # favouritesSlice.ts
│   │       ├── storage/           # favouritesStorage.ts (AsyncStorage adapter)
│   │       ├── types/             # favourite.types.ts
│   │       └── utils/             # favouritesUtils.ts (code normalization & resolver)
│   ├── navigation/
│   │   ├── types/
│   │   │   └── navigation.types.ts # Typed param lists & composite screen props
│   │   ├── stacks/
│   │   │   ├── AuthStack.tsx       # Login <-> Register stack
│   │   │   ├── HomeStack.tsx       # Home -> CountryDetails stack
│   │   │   └── MainStack.tsx       # Authenticated root stack wrapping MainTabs
│   │   ├── tabs/
│   │   │   └── BottomTabNavigator.tsx # HomeTab & FavouritesTab
│   │   └── RootNavigator.tsx       # Redux auth-state gate (initializing/auth/main)
│   ├── services/
│   │   ├── api/
│   │   │   └── baseApi.ts         # Shared RTK Query baseApi (injectEndpoints target)
│   │   ├── storage/
│   │   │   ├── secureStorage.ts   # Expo SecureStore token adapter (Keychain/Keystore)
│   │   │   ├── storageKeys.ts     # Centralized secure storage keys
│   │   │   └── index.ts           # Public secure storage exports
│   │   └── favouritesStorage.ts   # Future AsyncStorage or MMKV adapter
│   ├── store/
│   │   ├── index.ts               # Redux Toolkit store (API reducer + middleware)
│   │   ├── hooks.ts               # Typed useAppDispatch, useAppSelector, useAppStore
│   │   └── devVerificationSlice.ts # Temporary Issue #4 Redux smoke-check slice
│   ├── hooks/
│   │   └── useDebounce.ts         # Reusable debounced value hook (300ms Smart Search)
│   ├── app/
│   │   ├── providers/             # ReduxProvider.tsx
│   │   ├── AppShell.tsx           # Startup theme restoration & themed NavigationContainer shell
│   │   └── InitialScreen.tsx      # Legacy setup verification screen
│   ├── components/
│   │   └── ui/                    # Theme-reactive UI primitives & ThemeToggleButton
│   │   ├── colors.ts
│   │   ├── radius.ts
│   │   ├── shadows.ts
│   │   ├── spacing.ts
│   │   ├── typography.ts
│   │   ├── ThemeProvider.tsx
│   │   └── index.ts
│   ├── types/                     # Shared app-wide TypeScript types
│   └── utils/                     # Pure generic utilities
├── AGENTS.md
├── AI_USAGE.md
├── PROJECT_CONTEXT.md
├── README.md
└── TASKS.md
```

## Structural Guidelines

- **Feature Isolation:** Keep auth, country discovery/search, and favourites logic inside their respective `src/features/*` folders.
- **No Cross-Feature Tight Coupling:** Features communicate through Redux state, navigation params, or shared components in `src/components/`.
- **Co-Located or Mirrored Tests:** Pure utility/validation/reducer tests live in `__tests__/` or alongside their modules (`*.test.ts`).

> **Note:** `src/theme/`, `src/components/ui/`, `src/store/`, `src/services/api/baseApi.ts`, `src/services/storage/`, `src/app/providers/ReduxProvider.tsx`, `src/navigation/`, and placeholder screens under `src/features/{auth,countries,favourites}/screens/` are implemented (`#2`–`#6`). Remaining feature logic, API endpoints, and favourites storage remain placeholders until their respective issues are implemented.

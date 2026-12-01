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
│   │   ├── InitialScreen.tsx      # Temporary design-system showcase screen
│   │   ├── AppProviders.tsx       # Future Redux Provider, SafeAreaProvider, NavigationContainer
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
│   │   │   ├── api/               # DummyJSON RTK Query endpoints
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── screens/           # LoginScreen, RegisterScreen
│   │   │   ├── state/             # authSlice (session status, user display name)
│   │   │   ├── types/
│   │   │   └── validation/        # Input validation schemas/rules
│   │   ├── countries/
│   │   │   ├── api/               # REST Countries RTK Query endpoints & normalizers
│   │   │   ├── components/        # RegionFilterChips, CountryDetailRow, etc.
│   │   │   ├── hooks/             # useDebounce, useCountriesSearch
│   │   │   ├── screens/           # HomeScreen, CountryDetailsScreen
│   │   │   ├── types/             # CountrySummary, CountryDetails
│   │   │   └── utils/             # Pure Smart Search filter & formatting helpers
│   │   └── favourites/
│   │       ├── components/
│   │       ├── screens/           # FavouritesScreen
│   │       ├── state/             # favouritesSlice
│   │       └── storage/           # Favourites persistence logic
│   ├── navigation/
│   │   ├── types.ts               # Typed param lists (AuthStackParamList, MainTabParamList, etc.)
│   │   ├── AuthNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   └── CountriesNavigator.tsx # Home -> CountryDetails stack
│   ├── services/
│   │   ├── secureTokenStorage.ts  # Keychain/Keystore adapter (Expo SecureStore)
│   │   └── favouritesStorage.ts   # AsyncStorage or MMKV adapter
│   ├── store/
│   │   ├── index.ts               # Redux store setup
│   │   └── hooks.ts               # Typed useAppDispatch & useAppSelector
│   ├── hooks/                     # Shared custom hooks
│   ├── theme/                     # Centralized design tokens & ThemeProvider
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

> **Note:** `src/theme/`, `src/components/ui/`, and `src/app/InitialScreen.tsx` are implemented (`#2`–`#3`). Remaining `src/` feature/store/navigation/service directories contain placeholders until their respective issues are implemented.

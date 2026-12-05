import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import React from 'react';
import { Pressable, Text } from 'react-native';

import { AppShell, buildNavigationTheme } from '@/app/AppShell';
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
  ThemeToggleButton,
} from '@/components/ui';
import {
  authReducer,
  setAuthenticated,
} from '@/features/auth/state/authSlice';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { RegionFilterChips } from '@/features/countries/components/RegionFilterChips';
import { HomeScreen } from '@/features/countries/screens/HomeScreen';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import {
  favouritesReducer,
  initializeFavourites,
} from '@/features/favourites/state/favouritesSlice';
import type {
  AuthStackScreenProps,
  HomeStackScreenProps,
} from '@/navigation/types/navigation.types';
import { baseApi } from '@/services/api/baseApi';
import { devVerificationReducer } from '@/store/devVerificationSlice';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import {
  ThemeProvider,
  darkColors,
  darkTheme,
  lightColors,
  lightTheme,
  selectIsDarkMode,
  selectThemeIsInitialized,
  selectThemeMode,
  themeReducer,
} from '@/theme';
import {
  restoreThemePreference,
  toggleThemePreference,
} from '@/theme/themeSession';
import {
  THEME_STORAGE_KEY,
  ThemeStorageError,
  getSavedThemeMode,
  saveThemeMode,
} from '@/theme/themeStorage';
import { useThemePreference } from '@/theme/useThemePreference';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@/store/hooks', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
  useAppStore: jest.fn(),
}));

jest.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/features/countries/api/countriesApi', () => ({
  ...jest.requireActual('@/features/countries/api/countriesApi'),
  useGetAllCountriesQuery: jest.fn(),
}));

jest.mock('@/features/favourites/hooks/useFavourites', () => ({
  useFavourites: jest.fn(),
}));

const mockedAsyncStorage = jest.mocked(AsyncStorage);
const mockedSecureStore = jest.mocked(SecureStore);
const mockedUseAppDispatch = jest.mocked(useAppDispatch);
const mockedUseAppSelector = jest.mocked(useAppSelector);
const mockedUseAppStore = jest.mocked(useAppStore);
const mockedUseAuth = jest.mocked(useAuth);
const mockedUseGetAllCountriesQuery = jest.mocked(useGetAllCountriesQuery);
const mockedUseFavourites = jest.mocked(useFavourites);

type ElementNode = React.ReactElement<Record<string, unknown>>;

function collectElements(
  node: React.ReactNode,
  predicate: (el: ElementNode) => boolean,
  acc: ElementNode[] = [],
): ElementNode[] {
  if (
    !node ||
    typeof node === 'boolean' ||
    typeof node === 'string' ||
    typeof node === 'number'
  ) {
    return acc;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => collectElements(child, predicate, acc));
    return acc;
  }
  if (React.isValidElement(node)) {
    const el = node as ElementNode;
    if (predicate(el)) {
      acc.push(el);
    }
    if (el.props && 'children' in el.props) {
      collectElements(el.props.children as React.ReactNode, predicate, acc);
    }
  }
  return acc;
}

function createThemeStore() {
  return configureStore({
    reducer: combineReducers({
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
      favourites: favouritesReducer,
      theme: themeReducer,
      devVerification: devVerificationReducer,
    }),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
}

describe('Remembered Dark Mode (Bonus)', () => {
  let store: ReturnType<typeof createThemeStore>;

  function bindHooks(targetStore: ReturnType<typeof createThemeStore>): void {
    mockedUseAppDispatch.mockImplementation(() => targetStore.dispatch);
    mockedUseAppStore.mockImplementation(
      () => targetStore as unknown as ReturnType<typeof useAppStore>,
    );
    mockedUseAppSelector.mockImplementation((selector) =>
      selector(targetStore.getState() as never),
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
    store = createThemeStore();
    bindHooks(store);

    jest.spyOn(React, 'useCallback').mockImplementation((fn) => fn);
    jest.spyOn(React, 'useMemo').mockImplementation((factory) => factory());
    jest.spyOn(React, 'useEffect').mockImplementation((effect) => {
      effect();
    });
    jest.spyOn(React, 'useState').mockImplementation(((init: unknown) => [
      typeof init === 'function' ? (init as () => unknown)() : init,
      jest.fn(),
    ]) as unknown as typeof React.useState);
    jest.spyOn(React, 'useRef').mockImplementation((val) => ({ current: val }));

    mockedUseAuth.mockReturnValue({
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
        gender: 'female',
        image: 'https://dummyjson.com/icon/emilys/128',
      },
      status: 'authenticated',
      isAuthenticated: true,
      isInitializing: false,
      isLoggingIn: false,
      isRegistering: false,
      error: null,
      restorationErrorType: null,
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
      restoreSession: jest.fn(),
      clearError: jest.fn(),
    });
    mockedUseGetAllCountriesQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isFetching: false,
      isError: false,
      error: undefined,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useGetAllCountriesQuery>);
    mockedUseFavourites.mockReturnValue({
      countryCodes: [],
      isLoading: false,
      isInitialized: true,
      loadError: null,
      persistenceError: null,
      isFavourite: () => false,
      isPending: () => false,
      addFavouriteCountry: jest.fn(),
      removeFavouriteCountry: jest.fn(),
      toggleFavourite: jest.fn(),
      reloadFavourites: jest.fn(),
      clearPersistenceError: jest.fn(),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('defaults to light mode when no saved preference exists and ignores SecureStore', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce(null);

    const mode = await getSavedThemeMode();
    expect(mode).toBe('light');

    const result = await restoreThemePreference(store.dispatch);
    expect(result).toEqual({ success: true, mode: 'light', error: null });
    expect(selectThemeMode(store.getState())).toBe('light');
    expect(selectIsDarkMode(store.getState())).toBe(false);
    expect(selectThemeIsInitialized(store.getState())).toBe(true);
    expect(mockedSecureStore.getItemAsync).not.toHaveBeenCalled();
    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('restores dark and light modes accurately and falls back safely for invalid stored values', async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce('dark');
    await restoreThemePreference(store.dispatch);
    expect(selectThemeMode(store.getState())).toBe('dark');
    expect(selectIsDarkMode(store.getState())).toBe(true);

    mockedAsyncStorage.getItem.mockResolvedValueOnce('light');
    await restoreThemePreference(store.dispatch);
    expect(selectThemeMode(store.getState())).toBe('light');

    mockedAsyncStorage.getItem.mockResolvedValueOnce('unexpected-theme-value');
    await restoreThemePreference(store.dispatch);
    expect(selectThemeMode(store.getState())).toBe('light');

    mockedAsyncStorage.getItem.mockResolvedValueOnce('{broken-json');
    await restoreThemePreference(store.dispatch);
    expect(selectThemeMode(store.getState())).toBe('light');
  });

  it('falls back safely to light mode and completes initialization if storage read or write fails', async () => {
    mockedAsyncStorage.getItem.mockRejectedValueOnce(new Error('Storage down'));
    await expect(getSavedThemeMode()).rejects.toThrow(ThemeStorageError);

    mockedAsyncStorage.getItem.mockRejectedValueOnce(new Error('Storage down'));
    const restoreResult = await restoreThemePreference(store.dispatch);
    expect(restoreResult.success).toBe(false);
    expect(restoreResult.mode).toBe('light');
    expect(selectThemeIsInitialized(store.getState())).toBe(true);
    expect(selectThemeMode(store.getState())).toBe('light');

    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Read-only'));
    await expect(saveThemeMode('dark')).rejects.toThrow(ThemeStorageError);

    mockedAsyncStorage.setItem.mockRejectedValueOnce(new Error('Read-only'));
    const toggleFailResult = await toggleThemePreference(
      store.dispatch,
      store.getState,
    );
    expect(toggleFailResult.success).toBe(false);
    expect(store.getState().theme.persistenceError).toContain('Unable to save');
  });

  it('switches themes back and forth, persists to AsyncStorage, and leaves auth & favourites intact', async () => {
    mockedAsyncStorage.setItem.mockResolvedValue();

    // Populate auth & favourites state
    store.dispatch(
      setAuthenticated({
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
        gender: 'female',
        image: 'https://dummyjson.com/icon/emilys/128',
      }),
    );
    store.dispatch(initializeFavourites(['LK', 'JP']));

    // Switch Light -> Dark
    const pref = useThemePreference();
    await pref.toggleTheme();
    expect(selectThemeMode(store.getState())).toBe('dark');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      'dark',
    );

    // Switch Dark -> Light
    await useThemePreference().toggleTheme();
    expect(selectThemeMode(store.getState())).toBe('light');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      'light',
    );

    // Auth & favourites remain untouched
    expect(store.getState().auth.status).toBe('authenticated');
    expect(store.getState().auth.user?.username).toBe('emilys');
    expect(store.getState().favourites.countryCodes).toEqual(['LK', 'JP']);
  });

  it('AppShell delays rendering until theme initializes, then wires NavigationContainer & StatusBar to the resolved theme', () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce('dark');

    // Before theme initialization completes, AppShell returns null to prevent wrong-theme flash
    const pendingTree = AppShell();
    expect(pendingTree).toBeNull();

    // After initialized in Dark Mode
    store.dispatch({ type: 'theme/initializeTheme', payload: 'dark' });
    const darkShell = AppShell();
    expect(darkShell).not.toBeNull();
    expect(darkShell?.type).toBe(ThemeProvider);
    expect(darkShell?.props.value).toEqual(darkTheme);

    const statusBar = collectElements(
      darkShell,
      (el) => el.type === StatusBar,
    )[0];
    expect(statusBar.props.style).toBe('light');

    const navContainer = collectElements(
      darkShell,
      (el) => el.type === NavigationContainer,
    )[0];
    expect(navContainer.props.theme).toEqual(buildNavigationTheme('dark'));
  });

  it('ThemeToggleButton reflects active theme state and toggles preference', async () => {
    mockedAsyncStorage.setItem.mockResolvedValue();
    store.dispatch({ type: 'theme/initializeTheme', payload: 'dark' });
    jest.spyOn(React, 'useContext').mockReturnValue(darkTheme);

    const tree = ThemeToggleButton({ showLabel: true });
    const pressable = collectElements(tree, (el) => el.type === Pressable)[0];
    expect(pressable.props.accessibilityState).toEqual({ checked: true });
    expect(pressable.props.accessibilityLabel).toContain('Dark mode active');

    const texts = collectElements(tree, (el) => el.type === AppText).map(
      (el) => String(el.props.children),
    );
    expect(texts).toContain('Dark');

    const icons = collectElements(tree, (el) => el.type === AppIcon);
    expect(icons[0].props.name).toBe('sun');

    (pressable.props.onPress as () => void)();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(selectThemeMode(store.getState())).toBe('light');
  });

  it('UI primitives and screens consume live Light and Dark theme colors consistently', () => {
    for (const activeTheme of [lightTheme, darkTheme]) {
      jest.spyOn(React, 'useContext').mockReturnValue(activeTheme);
      const expectedColors =
        activeTheme.mode === 'dark' ? darkColors : lightColors;

      const cardTree = AppCard({ children: React.createElement(Text, null, 'Hi') });
      expect(cardTree.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ backgroundColor: expectedColors.surface }),
        ]),
      );

      const screenTree = AppScreen({ children: React.createElement(Text, null, 'Screen') });
      expect(screenTree.props.style).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            backgroundColor: expectedColors.background,
          }),
        ]),
      );

      const primaryBtn = AppButton({ title: 'Go', onPress: jest.fn() });
      const textChild = collectElements(
        primaryBtn,
        (el) => el.type === AppText,
      )[0];
      expect(textChild.props.color).toBe(expectedColors.textInverse);

      const accentBtn = AppButton({
        title: 'Explore',
        variant: 'accent',
        onPress: jest.fn(),
      });
      const accentPressable = collectElements(
        accentBtn,
        (el) => el.type === Pressable,
      )[0];
      const accentStyle = (
        accentPressable.props.style as (state: { pressed: boolean }) => unknown[]
      )({ pressed: false });
      expect(accentStyle).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            backgroundColor: expectedColors.secondary,
          }),
        ]),
      );

      const loaderTree = AppLoader({});
      expect(loaderTree).toBeTruthy();
      const emptyTree = AppEmptyState({ title: 'Empty' });
      expect(emptyTree).toBeTruthy();
      const errorTree = AppErrorState({ title: 'Err' });
      expect(errorTree).toBeTruthy();

      const chipsTree = RegionFilterChips({
        selectedRegion: 'Asia',
        onSelectRegion: jest.fn(),
      });
      const chipTexts = collectElements(
        chipsTree,
        (el) => el.type === AppText && el.props.children === 'Asia',
      );
      expect(chipTexts[0].props.color).toBe(expectedColors.textInverse);

      const loginTree = LoginScreen({
        navigation: {
          navigate: jest.fn(),
        } as unknown as AuthStackScreenProps<'Login'>['navigation'],
        route: {
          key: 'Login-theme',
          name: 'Login',
          params: undefined,
        } as AuthStackScreenProps<'Login'>['route'],
      });
      expect(
        collectElements(loginTree, (el) => el.type === ThemeToggleButton),
      ).toHaveLength(1);

      const homeTree = HomeScreen({
        navigation: {
          navigate: jest.fn(),
        } as unknown as HomeStackScreenProps<'Home'>['navigation'],
        route: {
          key: 'Home-theme',
          name: 'Home',
          params: undefined,
        } as HomeStackScreenProps<'Home'>['route'],
      });
      expect(
        collectElements(homeTree, (el) => el.type === ThemeToggleButton),
      ).toHaveLength(1);
    }
  });
});

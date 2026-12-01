import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  ThemeProvider,
  getTheme,
  selectThemeIsInitialized,
  selectThemeMode,
} from '@/theme';
import { restoreThemePreference } from '@/theme/themeSession';

export function buildNavigationTheme(mode: 'light' | 'dark'): NavigationTheme {
  const baseTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  const appTheme = getTheme(mode);

  return {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: appTheme.colors.primary,
      background: appTheme.colors.background,
      card: appTheme.colors.surface,
      text: appTheme.colors.textPrimary,
      border: appTheme.colors.border,
      notification: appTheme.colors.primary,
    },
  };
}

/**
 * Restores persisted theme preference before mounting ThemeProvider,
 * NavigationContainer, and RootNavigator so the initial render matches
 * the user's saved theme without flickering.
 */
export function AppShell(): React.JSX.Element | null {
  const dispatch = useAppDispatch();
  const mode = useAppSelector(selectThemeMode);
  const isThemeInitialized = useAppSelector(selectThemeIsInitialized);

  React.useEffect(() => {
    void restoreThemePreference(dispatch);
  }, [dispatch]);

  const resolvedTheme = React.useMemo(() => getTheme(mode), [mode]);
  const navigationTheme = React.useMemo(
    () => buildNavigationTheme(mode),
    [mode],
  );

  if (!isThemeInitialized) {
    return null;
  }

  return (
    <ThemeProvider value={resolvedTheme}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );
}

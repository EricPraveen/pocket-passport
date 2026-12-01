import React from 'react';

import { getColors, type Colors, type ThemeMode } from './colors';
import { radius, type Radius } from './radius';
import { shadows, type Shadows } from './shadows';
import { spacing, type Spacing } from './spacing';
import { typography, type Typography } from './typography';

export interface Theme {
  mode: ThemeMode;
  isDark: boolean;
  colors: Colors;
  typography: Typography;
  spacing: Spacing;
  radius: Radius;
  shadows: Shadows;
}

export function getTheme(mode: ThemeMode): Theme {
  return {
    mode,
    isDark: mode === 'dark',
    colors: getColors(mode),
    typography,
    spacing,
    radius,
    shadows,
  };
}

export const lightTheme: Theme = getTheme('light');
export const darkTheme: Theme = getTheme('dark');
export const theme: Theme = lightTheme;

const ThemeContext = React.createContext<Theme>(theme);

export interface ThemeProviderProps {
  children: React.ReactNode;
  value?: Theme;
}

export function ThemeProvider({
  children,
  value = theme,
}: ThemeProviderProps): React.JSX.Element {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return React.useContext(ThemeContext);
}

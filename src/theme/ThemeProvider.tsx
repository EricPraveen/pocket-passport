import React, { createContext, useContext } from 'react';

import { colors, type Colors } from './colors';
import { radius, type Radius } from './radius';
import { shadows, type Shadows } from './shadows';
import { spacing, type Spacing } from './spacing';
import { typography, type Typography } from './typography';

export interface Theme {
  colors: Colors;
  typography: Typography;
  spacing: Spacing;
  radius: Radius;
  shadows: Shadows;
}

export const theme: Theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
};

const ThemeContext = createContext<Theme>(theme);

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
  return useContext(ThemeContext);
}

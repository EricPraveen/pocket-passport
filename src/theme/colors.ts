export type ThemeMode = 'light' | 'dark';

export const lightColors = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#EFF6FF',
  secondary: '#0EA5E9',
  secondaryLight: '#F0F9FF',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',

  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',

  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  divider: '#E2E8F0',

  success: '#16A34A',
  successBackground: '#F0FDF4',
  warning: '#D97706',
  warningBackground: '#FFFBEB',
  error: '#DC2626',
  errorBackground: '#FEF2F2',

  disabledBackground: '#E2E8F0',
  disabledText: '#94A3B8',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export type Colors = {
  [K in keyof typeof lightColors]: string;
};

export const darkColors: Colors = {
  primary: '#60A5FA',
  primaryDark: '#93C5FD',
  primaryLight: '#1E3A5F',
  secondary: '#38BDF8',
  secondaryLight: '#0C2D48',

  background: '#0B1120',
  surface: '#111827',
  surfaceMuted: '#1E293B',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  textInverse: '#0B1120',

  border: '#1E293B',
  borderStrong: '#334155',
  divider: '#1E293B',

  success: '#4ADE80',
  successBackground: '#052E16',
  warning: '#FBBF24',
  warningBackground: '#451A03',
  error: '#F87171',
  errorBackground: '#3B1219',

  disabledBackground: '#1E293B',
  disabledText: '#64748B',
  overlay: 'rgba(2, 6, 23, 0.7)',
};

export const colors: Colors = lightColors;

export function getColors(mode: ThemeMode): Colors {
  return mode === 'dark' ? darkColors : lightColors;
}

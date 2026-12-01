export const colors = {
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

export type Colors = typeof colors;

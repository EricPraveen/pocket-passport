export type ThemeMode = 'light' | 'dark';

export const lightColors = {
  // Warm cream & ivory travel canvas paired with deep teal and golden-orange accents
  primary: '#315F59',
  primaryDark: '#263A35',
  primaryLight: '#E3EEE9',
  secondary: '#E6B36F',
  secondaryLight: '#FBE8D2',

  background: '#FFF4E4',
  surface: '#FFFBF4',
  surfaceMuted: '#FBE8D2',

  textPrimary: '#1F332E',
  textSecondary: '#666B62',
  textTertiary: '#93968C',
  textInverse: '#FFF9F0',

  border: '#E8D6BF',
  borderStrong: '#D6BE9F',
  divider: '#EEDEC9',

  success: '#2E7D5B',
  successBackground: '#E5F3EC',
  warning: '#C97E24',
  warningBackground: '#FDF1DC',
  error: '#C54238',
  errorBackground: '#FDECEB',

  disabledBackground: '#EFE1CE',
  disabledText: '#9A9386',
  overlay: 'rgba(26, 40, 36, 0.55)',
} as const;

export type Colors = {
  [K in keyof typeof lightColors]: string;
};

export const darkColors: Colors = {
  // Deep forest teal canvas with elevated slate-teal surfaces, warm cream text & golden highlights
  primary: '#5FA89D',
  primaryDark: '#8CD1C6',
  primaryLight: '#1E3A35',
  secondary: '#E6B36F',
  secondaryLight: '#3B2E1E',

  background: '#101E1B',
  surface: '#172925',
  surfaceMuted: '#203732',

  textPrimary: '#FFF2DF',
  textSecondary: '#B3C3BD',
  textTertiary: '#7E918A',
  textInverse: '#101E1B',

  border: '#28423D',
  borderStrong: '#385851',
  divider: '#253E39',

  success: '#5CCB8B',
  successBackground: '#123626',
  warning: '#E6B36F',
  warningBackground: '#392C19',
  error: '#F07E74',
  errorBackground: '#3B1B1D',

  disabledBackground: '#223631',
  disabledText: '#6F837C',
  overlay: 'rgba(8, 17, 15, 0.75)',
};

export const colors: Colors = lightColors;

export function getColors(mode: ThemeMode): Colors {
  return mode === 'dark' ? darkColors : lightColors;
}

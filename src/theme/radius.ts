export const radius = {
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export type Radius = typeof radius;
export type RadiusKey = keyof Radius;

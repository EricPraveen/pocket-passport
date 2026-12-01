export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  touchTargetMin: 48,
} as const;

export type Spacing = typeof spacing;
export type SpacingKey = keyof Spacing;

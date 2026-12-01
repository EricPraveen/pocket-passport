import React from 'react';
import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import { typography, useTheme } from '@/theme';

export type AppTextVariant =
  | 'heading'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'caption'
  | 'label';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

const variantStyleMap: Record<AppTextVariant, TextStyle> = {
  heading: typography.largeHeading,
  title: typography.screenTitle,
  subtitle: typography.sectionHeading,
  body: typography.body,
  caption: typography.caption,
  label: typography.label,
};

export function AppText({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}: AppTextProps): React.JSX.Element {
  const { colors } = useTheme();
  const defaultColorMap: Record<AppTextVariant, string> = {
    heading: colors.textPrimary,
    title: colors.textPrimary,
    subtitle: colors.textSecondary,
    body: colors.textPrimary,
    caption: colors.textSecondary,
    label: colors.textPrimary,
  };
  const resolvedColor = color ?? defaultColorMap[variant];

  return (
    <Text
      style={[
        variantStyleMap[variant],
        { color: resolvedColor },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

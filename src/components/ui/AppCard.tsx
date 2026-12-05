import React from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { radius, shadows, spacing, useTheme, type SpacingKey } from '@/theme';

export interface AppCardProps extends ViewProps {
  children: React.ReactNode;
  padding?: SpacingKey | number;
  bordered?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppCard({
  children,
  padding = 'lg',
  bordered = true,
  elevated = true,
  style,
  ...rest
}: AppCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const resolvedPadding = typeof padding === 'number' ? padding : spacing[padding];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, padding: resolvedPadding },
        bordered
          ? [styles.bordered, { borderColor: colors.border }]
          : undefined,
        elevated ? shadows.sm : shadows.none,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius['2xl'],
  },
  bordered: {
    borderWidth: 1,
  },
});

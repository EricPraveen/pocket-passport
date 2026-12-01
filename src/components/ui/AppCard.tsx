import React from 'react';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadows, spacing, type SpacingKey } from '@/theme';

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
  const resolvedPadding = typeof padding === 'number' ? padding : spacing[padding];

  return (
    <View
      style={[
        styles.card,
        { padding: resolvedPadding },
        bordered ? styles.bordered : undefined,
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
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
  },
  bordered: {
    borderWidth: 1,
    borderColor: colors.border,
  },
});

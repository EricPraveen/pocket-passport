import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacing, useTheme } from '@/theme';

import { AppText } from './AppText';

export interface AppLoaderProps {
  message?: string;
  size?: 'small' | 'large';
  color?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppLoader({
  message,
  size = 'large',
  color,
  accessibilityLabel,
  style,
}: AppLoaderProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.container, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? message ?? 'Loading'}
      accessibilityLiveRegion="polite"
    >
      <ActivityIndicator size={size} color={color ?? colors.primary} />
      {message ? (
        <AppText variant="caption" align="center" style={styles.message}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  message: {
    marginTop: spacing.xs,
  },
});

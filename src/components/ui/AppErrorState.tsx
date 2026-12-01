import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { AppButton } from './AppButton';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface AppErrorStateProps {
  title: string;
  message?: string;
  icon?: FeatherIconName;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function AppErrorState({
  title,
  message,
  icon = 'alert-triangle',
  retryLabel = 'Try again',
  onRetry,
  style,
}: AppErrorStateProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]} accessibilityLiveRegion="polite">
      <View
        style={[styles.iconBadge, { backgroundColor: colors.errorBackground }]}
      >
        <AppIcon name={icon} size={24} color={colors.error} />
      </View>
      <AppText variant="subtitle" color={colors.textPrimary} align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" color={colors.textSecondary} align="center">
          {message}
        </AppText>
      ) : null}
      {onRetry ? (
        <AppButton
          title={retryLabel}
          onPress={onRetry}
          variant="outline"
          leadingIcon="refresh-cw"
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  button: {
    marginTop: spacing.sm,
  },
});

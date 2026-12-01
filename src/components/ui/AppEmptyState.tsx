import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { AppButton } from './AppButton';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface AppEmptyStateProps {
  title: string;
  message?: string;
  icon?: FeatherIconName;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function AppEmptyState({
  title,
  message,
  icon = 'compass',
  actionLabel,
  onAction,
  style,
}: AppEmptyStateProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]} accessibilityLiveRegion="polite">
      <View
        style={[styles.iconBadge, { backgroundColor: colors.primaryLight }]}
      >
        <AppIcon name={icon} size={24} color={colors.primary} />
      </View>
      <AppText variant="subtitle" color={colors.textPrimary} align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" color={colors.textSecondary} align="center">
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton
          title={actionLabel}
          onPress={onAction}
          variant="secondary"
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

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { radius, spacing, useTheme } from '@/theme';

export interface FavouritesErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
}

/**
 * Compact non-blocking banner displayed when a local AsyncStorage favourites
 * write fails so users are informed without losing screen context.
 */
export function FavouritesErrorBanner({
  message,
  onDismiss,
}: FavouritesErrorBannerProps): React.JSX.Element | null {
  const { colors } = useTheme();

  if (!message) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.errorBackground,
          borderColor: colors.error,
        },
      ]}
      accessibilityLiveRegion="polite"
    >
      <AppIcon name="alert-circle" size={16} color={colors.error} />
      <AppText variant="caption" color={colors.error} style={styles.message}>
        {message}
      </AppText>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss favourites save error"
        style={styles.dismissButton}
      >
        <AppIcon name="x" size={16} color={colors.error} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  message: {
    flex: 1,
  },
  dismissButton: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
  },
});

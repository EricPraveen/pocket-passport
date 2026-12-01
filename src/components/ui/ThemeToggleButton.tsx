import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';
import { useThemePreference } from '@/theme/useThemePreference';

import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

export interface ThemeToggleButtonProps {
  showLabel?: boolean;
}

/**
 * Accessible toggle button for switching between Light Mode and Dark Mode
 * while persisting the preference to local storage.
 */
export function ThemeToggleButton({
  showLabel = true,
}: ThemeToggleButtonProps): React.JSX.Element {
  const { colors } = useTheme();
  const { isDark, toggleTheme } = useThemePreference();

  const handlePress = React.useCallback(() => {
    void toggleTheme();
  }, [toggleTheme]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="switch"
      accessibilityLabel={
        isDark
          ? 'Dark mode active, switch to light mode'
          : 'Light mode active, switch to dark mode'
      }
      accessibilityState={{ checked: isDark }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.borderStrong,
        },
        pressed ? styles.pressed : undefined,
      ]}
    >
      <View style={styles.content}>
        <AppIcon
          name={isDark ? 'sun' : 'moon'}
          size={16}
          color={isDark ? colors.warning : colors.primary}
        />
        {showLabel ? (
          <AppText
            variant="caption"
            color={colors.textPrimary}
            style={styles.label}
          >
            {isDark ? 'Dark' : 'Light'}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: spacing.touchTargetMin,
    minWidth: spacing.touchTargetMin,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  label: {
    fontWeight: '600',
  },
});

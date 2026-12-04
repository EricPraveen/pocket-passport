import React from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet } from 'react-native';

import { AppIcon } from '@/components/ui';
import { radius, spacing, useTheme } from '@/theme';

export interface RemoveCompletedButtonProps {
  countryCode: string;
  countryName?: string;
  disabled?: boolean;
  onPress: (target: { countryCode: string; countryName: string }) => void;
}

/**
 * Accessible icon button rendered on Completed Countries cards to trigger the
 * confirmation dialog before removing a completed country.
 */
export function RemoveCompletedButton({
  countryCode,
  countryName,
  disabled = false,
  onPress,
}: RemoveCompletedButtonProps): React.JSX.Element {
  const { colors } = useTheme();
  const normalizedCode = countryCode.trim().toUpperCase();
  const displayName = countryName?.trim() || normalizedCode;

  const handlePress = React.useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.();
      if (!disabled && normalizedCode.length > 0) {
        onPress({
          countryCode: normalizedCode,
          countryName: displayName,
        });
      }
    },
    [disabled, displayName, normalizedCode, onPress],
  );

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || normalizedCode.length === 0}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${displayName} from completed countries`}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.errorBackground,
          borderColor: colors.error,
        },
        pressed && !disabled ? styles.pressed : undefined,
        disabled ? styles.disabled : undefined,
      ]}
    >
      <AppIcon name="trash-2" size={18} color={colors.error} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    width: spacing.touchTargetMin,
    height: spacing.touchTargetMin,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.55,
  },
});

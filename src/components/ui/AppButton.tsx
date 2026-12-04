import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { radius, spacing, typography, useTheme, type Colors } from '@/theme';

import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export type AppButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'outline'
  | 'ghost';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

interface VariantPalette {
  background: string;
  pressedBackground: string;
  borderColor: string;
  textColor: string;
}

function getVariantPalettes(
  colors: Colors,
): Record<AppButtonVariant, VariantPalette> {
  return {
    primary: {
      background: colors.primary,
      pressedBackground: colors.primaryDark,
      borderColor: colors.primary,
      textColor: colors.textInverse,
    },
    accent: {
      background: colors.secondary,
      pressedBackground: colors.secondary,
      borderColor: colors.secondary,
      textColor: '#1F332E',
    },
    secondary: {
      background: colors.secondaryLight,
      pressedBackground: colors.border,
      borderColor: colors.border,
      textColor: colors.primaryDark,
    },
    outline: {
      background: colors.surface,
      pressedBackground: colors.surfaceMuted,
      borderColor: colors.borderStrong,
      textColor: colors.textPrimary,
    },
    ghost: {
      background: 'transparent',
      pressedBackground: colors.surfaceMuted,
      borderColor: 'transparent',
      textColor: colors.primary,
    },
  };
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leadingIcon,
  trailingIcon,
  accessibilityLabel,
  accessibilityHint,
  style,
  textStyle,
}: AppButtonProps): React.JSX.Element {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  const palette = getVariantPalettes(colors)[variant];
  const resolvedTextColor = isDisabled ? colors.disabledText : palette.textColor;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: isDisabled
            ? variant === 'ghost'
              ? 'transparent'
              : colors.disabledBackground
            : pressed
              ? palette.pressedBackground
              : palette.background,
          borderColor: isDisabled
            ? variant === 'ghost'
              ? 'transparent'
              : colors.disabledBackground
            : palette.borderColor,
        },
        pressed && !isDisabled ? styles.pressed : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={resolvedTextColor}
          accessibilityLabel="Loading"
        />
      ) : (
        <View style={styles.content}>
          {leadingIcon ? (
            <AppIcon name={leadingIcon} size={18} color={resolvedTextColor} />
          ) : null}
          <AppText
            variant="label"
            color={resolvedTextColor}
            style={[typography.button, textStyle]}
            numberOfLines={1}
          >
            {title}
          </AppText>
          {trailingIcon ? (
            <AppIcon name={trailingIcon} size={18} color={resolvedTextColor} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: spacing.touchTargetMin,
    minWidth: spacing.touchTargetMin,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.92,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});

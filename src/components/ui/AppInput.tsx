import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface AppInputProps
  extends Omit<
    TextInputProps,
    'editable' | 'value' | 'onChangeText' | 'placeholder' | 'keyboardType' | 'secureTextEntry' | 'style'
  > {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  disabled?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  leadingAccessory?: React.ReactNode;
  trailingAccessory?: React.ReactNode;
  onTrailingPress?: () => void;
  trailingAccessibilityLabel?: string;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  disabled = false,
  secureTextEntry = false,
  keyboardType = 'default',
  leadingIcon,
  trailingIcon,
  leadingAccessory,
  trailingAccessory,
  onTrailingPress,
  trailingAccessibilityLabel,
  inputRef,
  accessibilityLabel,
  containerStyle,
  inputContainerStyle,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps): React.JSX.Element {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error && error.trim().length > 0);
  const borderColor = hasError
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.borderStrong;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText
          variant="label"
          color={hasError ? colors.error : colors.textPrimary}
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            borderColor,
            backgroundColor: disabled ? colors.surfaceMuted : colors.surface,
          },
          inputContainerStyle,
        ]}
      >
        {leadingAccessory ? (
          <View style={styles.accessory}>{leadingAccessory}</View>
        ) : leadingIcon ? (
          <View style={styles.accessory}>
            <AppIcon
              name={leadingIcon}
              size={18}
              color={hasError ? colors.error : colors.textSecondary}
            />
          </View>
        ) : null}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          editable={!disabled}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          accessibilityState={{ disabled }}
          style={[
            styles.input,
            disabled ? styles.disabledInput : undefined,
          ]}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />

        {trailingAccessory ? (
          <View style={styles.accessory}>{trailingAccessory}</View>
        ) : trailingIcon ? (
          onTrailingPress ? (
            <Pressable
              onPress={onTrailingPress}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={trailingAccessibilityLabel ?? 'Input action'}
              style={styles.trailingButton}
            >
              <AppIcon
                name={trailingIcon}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
          ) : (
            <View style={styles.accessory}>
              <AppIcon
                name={trailingIcon}
                size={18}
                color={hasError ? colors.error : colors.textSecondary}
              />
            </View>
          )
        ) : null}
      </View>

      {hasError ? (
        <View
          style={styles.errorRow}
          accessibilityLiveRegion="polite"
        >
          <AppIcon name="alert-circle" size={14} color={colors.error} />
          <AppText variant="caption" color={colors.error} style={styles.errorText}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.xs,
  },
  inputContainer: {
    minHeight: spacing.touchTargetMin,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: spacing.touchTargetMin,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  disabledInput: {
    color: colors.disabledText,
  },
  accessory: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailingButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  errorText: {
    flex: 1,
  },
});

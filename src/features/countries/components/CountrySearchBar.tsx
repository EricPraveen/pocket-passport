import React from 'react';
import { Keyboard, type StyleProp, type ViewStyle } from 'react-native';

import { AppInput } from '@/components/ui';

export interface CountrySearchBarProps {
  value: string;
  onChangeText: (query: string) => void;
  onClear: () => void;
  placeholder?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Controlled country search input structured as an isolated component so
 * Issue #14 can layer debounced Smart Search and region filter chips on top
 * without rewriting HomeScreen.
 */
export function CountrySearchBar({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search countries...',
  disabled = false,
  style,
}: CountrySearchBarProps): React.JSX.Element {
  const hasValue = value.length > 0;

  return (
    <AppInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      disabled={disabled}
      leadingIcon="search"
      trailingIcon={hasValue ? 'x' : undefined}
      onTrailingPress={hasValue ? onClear : undefined}
      trailingAccessibilityLabel={hasValue ? 'Clear country search' : undefined}
      accessibilityLabel="Search countries"
      accessibilityHint="Filters cached countries by name, official name, capital, or region"
      returnKeyType="search"
      autoCapitalize="words"
      autoCorrect={false}
      onSubmitEditing={() => Keyboard.dismiss()}
      containerStyle={style}
    />
  );
}

import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import { colors } from '@/theme';

export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

export interface AppIconProps {
  name: FeatherIconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
  style?: StyleProp<TextStyle>;
}

export function AppIcon({
  name,
  size = 20,
  color = colors.textPrimary,
  accessibilityLabel,
  style,
}: AppIconProps): React.JSX.Element {
  const isDecorative = !accessibilityLabel;

  return (
    <Feather
      name={name}
      size={size}
      color={color}
      style={style}
      accessible={!isDecorative}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={isDecorative}
      importantForAccessibility={isDecorative ? 'no' : 'yes'}
    />
  );
}

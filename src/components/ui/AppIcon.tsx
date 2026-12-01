import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import { useTheme } from '@/theme';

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
  color,
  accessibilityLabel,
  style,
}: AppIconProps): React.JSX.Element {
  const { colors } = useTheme();
  const isDecorative = !accessibilityLabel;

  return (
    <Feather
      name={name}
      size={size}
      color={color ?? colors.textPrimary}
      style={style}
      accessible={!isDecorative}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={isDecorative}
      importantForAccessibility={isDecorative ? 'no' : 'yes'}
    />
  );
}

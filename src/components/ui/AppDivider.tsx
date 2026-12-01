import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing, type SpacingKey } from '@/theme';

export interface AppDividerProps {
  spacingSize?: SpacingKey;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppDivider({
  spacingSize = 'md',
  color = colors.divider,
  style,
}: AppDividerProps): React.JSX.Element {
  const verticalMargin = spacing[spacingSize];

  return (
    <View
      style={[
        styles.divider,
        { marginVertical: verticalMargin, backgroundColor: color },
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

const styles = StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
});

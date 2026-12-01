import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, AppText, type FeatherIconName } from '@/components/ui';
import { spacing, useTheme } from '@/theme';

export interface DetailInfoRowProps {
  label: string;
  value: string;
  icon: FeatherIconName;
}

/**
 * Compact label/value presentation row shared across Country Details cards.
 */
export function DetailInfoRow({
  label,
  value,
  icon,
}: DetailInfoRowProps): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.labelGroup}>
        <AppIcon name={icon} size={16} color={colors.primary} />
        <AppText variant="caption" color={colors.textSecondary}>
          {label}
        </AppText>
      </View>
      <AppText variant="label" color={colors.textPrimary} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
    paddingTop: 2,
  },
  value: {
    flex: 1,
    textAlign: 'right',
  },
});

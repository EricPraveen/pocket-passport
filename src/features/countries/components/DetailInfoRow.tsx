import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, AppText, type FeatherIconName } from '@/components/ui';
import { radius, spacing, useTheme } from '@/theme';

export interface DetailInfoRowProps {
  label: string;
  value: string;
  icon: FeatherIconName;
}

/**
 * Compact travel-themed label/value row shared across Country Details cards.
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
        <View
          style={[
            styles.iconChip,
            { backgroundColor: colors.secondaryLight },
          ]}
        >
          <AppIcon name={icon} size={14} color={colors.primary} />
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  iconChip: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    flex: 1,
    textAlign: 'right',
  },
});

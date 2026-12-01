import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import {
  type RegionFilterOption,
  SMART_SEARCH_REGIONS,
} from '@/features/countries/utils/countryListUtils';
import { colors, radius, spacing } from '@/theme';

export interface RegionFilterChipsProps {
  selectedRegion: RegionFilterOption;
  onSelectRegion: (region: RegionFilterOption) => void;
  disabled?: boolean;
}

/**
 * Horizontally scrollable region filter chips for Smart Search on HomeScreen.
 */
export function RegionFilterChips({
  selectedRegion,
  onSelectRegion,
  disabled = false,
}: RegionFilterChipsProps): React.JSX.Element {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
      accessibilityRole="tablist"
      accessibilityLabel="Filter countries by region"
    >
      {SMART_SEARCH_REGIONS.map((region) => {
        const isSelected = region === selectedRegion;

        return (
          <Pressable
            key={region}
            onPress={() => onSelectRegion(region)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={`Filter by ${region}`}
            accessibilityState={{ selected: isSelected, disabled }}
            style={({ pressed }) => [
              styles.chip,
              isSelected ? styles.chipSelected : styles.chipUnselected,
              pressed && !disabled ? styles.chipPressed : undefined,
              disabled ? styles.chipDisabled : undefined,
            ]}
          >
            <AppText
              variant="caption"
              color={isSelected ? colors.textInverse : colors.textPrimary}
              style={isSelected ? styles.labelSelected : styles.labelUnselected}
            >
              {region}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 2,
  },
  chip: {
    minHeight: spacing.touchTargetMin,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipUnselected: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipDisabled: {
    opacity: 0.55,
  },
  labelSelected: {
    fontWeight: '600',
  },
  labelUnselected: {
    fontWeight: '500',
  },
});

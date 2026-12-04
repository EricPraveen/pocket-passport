import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppIcon, AppText } from '@/components/ui';
import { useGetCountryByCodeQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import { radius, spacing, useTheme } from '@/theme';

import { RemoveCompletedButton } from './RemoveCompletedButton';

export interface CompletedCountryByCodeCardProps {
  countryCode: string;
  isRemoving?: boolean;
  onSelectCountry: (countryCode: string) => void;
  onRequestRemove: (target: { countryCode: string; countryName: string }) => void;
}

/**
 * Fallback resolver rendered when a completed country code is missing from the
 * current cached list, fetching details via the existing country-by-code endpoint.
 */
export function CompletedCountryByCodeCard({
  countryCode,
  isRemoving = false,
  onSelectCountry,
  onRequestRemove,
}: CompletedCountryByCodeCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const { data, isLoading, isFetching, isError, refetch } =
    useGetCountryByCodeQuery(countryCode);

  if (data) {
    return (
      <CountryCard
        country={data}
        onPress={onSelectCountry}
        actionSlot={
          <RemoveCompletedButton
            countryCode={data.cca2 || data.cca3 || countryCode}
            countryName={data.commonName}
            disabled={isRemoving}
            onPress={onRequestRemove}
          />
        }
      />
    );
  }

  return (
    <AppCard padding="md" style={styles.card}>
      <View style={styles.row}>
        <Pressable
          onPress={() => onSelectCountry(countryCode)}
          accessibilityRole="button"
          accessibilityLabel={`Open country details for ${countryCode}`}
          style={styles.pressable}
        >
          <View
            style={[
              styles.codeBadge,
              { backgroundColor: colors.primaryLight },
            ]}
          >
            {isLoading || isFetching ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <AppIcon name="globe" size={18} color={colors.primary} />
            )}
          </View>
          <View style={styles.textGroup}>
            <AppText variant="label">{countryCode}</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              {isLoading || isFetching
                ? 'Loading country details...'
                : isError
                  ? 'Could not load country details. Tap to open or retry.'
                  : 'Completed country • Tap to open details'}
            </AppText>
          </View>
        </Pressable>

        <RemoveCompletedButton
          countryCode={countryCode}
          countryName={countryCode}
          disabled={isRemoving}
          onPress={onRequestRemove}
        />
      </View>

      {isError ? (
        <View style={styles.retryRow}>
          <AppButton
            title="Retry"
            variant="outline"
            leadingIcon="refresh-cw"
            onPress={() => void refetch()}
          />
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: spacing.touchTargetMin,
  },
  codeBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  retryRow: {
    marginTop: spacing.sm,
  },
});

import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppCard, AppIcon, AppText } from '@/components/ui';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import {
  formatPopulation,
  getCountryDisplayCapital,
  getCountryDisplayRegion,
  resolveCountryFlagImageUrl,
} from '@/features/countries/utils/countryListUtils';
import { radius, spacing, useTheme } from '@/theme';

export interface CountryCardProps {
  country: CountrySummary;
  onPress: (countryCode: string) => void;
  actionSlot?: React.ReactNode;
}

function CountryCardComponent({
  country,
  onPress,
  actionSlot,
}: CountryCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const flagImageUrl = resolveCountryFlagImageUrl(country.flagPngUrl);
  const [failedImageUrl, setFailedImageUrl] = React.useState<string | null>(
    null,
  );
  const imageLoadFailed =
    Boolean(flagImageUrl) && failedImageUrl === flagImageUrl;

  const capitalLabel = getCountryDisplayCapital(country.capital);
  const regionLabel = getCountryDisplayRegion(country.region);
  const populationLabel = formatPopulation(country.population);
  const showOfficialName =
    country.officialName.trim().length > 0 &&
    country.officialName.trim().toLowerCase() !==
      country.commonName.trim().toLowerCase();

  const navigationCode =
    country.cca2.trim() || country.cca3.trim() || country.commonName;
  const flagAccessibilityLabel =
    country.flagAlt ?? `Flag of ${country.commonName}`;
  const cardAccessibilityLabel = [
    country.commonName,
    showOfficialName ? country.officialName : null,
    `Region ${regionLabel}`,
    `Capital ${capitalLabel}`,
    `Population ${populationLabel}`,
  ]
    .filter(Boolean)
    .join(', ');

  const shouldRenderImage = Boolean(flagImageUrl) && !imageLoadFailed;

  return (
    <AppCard padding="md" style={styles.card}>
      <View style={styles.row}>
        <Pressable
          onPress={() => onPress(navigationCode)}
          accessibilityRole="button"
          accessibilityLabel={cardAccessibilityLabel}
          accessibilityHint="Opens country details"
          style={({ pressed }) => [
            styles.cardPressable,
            pressed ? styles.pressed : undefined,
          ]}
        >
          <View
            style={[
              styles.flagFrame,
              {
                borderColor: colors.border,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
          >
            {shouldRenderImage && flagImageUrl ? (
              <Image
                source={{ uri: flagImageUrl }}
                resizeMode="contain"
                onError={() => setFailedImageUrl(flagImageUrl)}
                accessible
                accessibilityLabel={flagAccessibilityLabel}
                style={styles.flagImage}
              />
            ) : (
              <View
                style={[
                  styles.flagFallback,
                  { backgroundColor: colors.surfaceMuted },
                ]}
                accessible
                accessibilityLabel={flagAccessibilityLabel}
              >
                {country.flagEmoji ? (
                  <AppText variant="title" style={styles.flagEmoji}>
                    {country.flagEmoji}
                  </AppText>
                ) : (
                  <AppIcon
                    name="flag"
                    size={22}
                    color={colors.textSecondary}
                  />
                )}
              </View>
            )}
          </View>

          <View style={styles.content}>
            <View style={styles.titleRow}>
              <AppText
                variant="label"
                numberOfLines={1}
                style={styles.commonName}
              >
                {country.commonName}
              </AppText>
              <View
                style={[
                  styles.regionPill,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <AppText
                  variant="caption"
                  color={colors.primaryDark}
                  numberOfLines={1}
                >
                  {regionLabel}
                </AppText>
              </View>
            </View>

            {showOfficialName ? (
              <AppText
                variant="caption"
                color={colors.textSecondary}
                numberOfLines={1}
              >
                {country.officialName}
              </AppText>
            ) : null}

            <View style={styles.metaList}>
              <View style={styles.metaItem}>
                <AppIcon
                  name="map-pin"
                  size={13}
                  color={colors.textSecondary}
                />
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  numberOfLines={1}
                  style={styles.metaText}
                >
                  {capitalLabel}
                </AppText>
              </View>

              <View style={styles.metaItem}>
                <AppIcon name="users" size={13} color={colors.textSecondary} />
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  numberOfLines={1}
                  style={styles.metaText}
                >
                  {populationLabel}
                </AppText>
              </View>
            </View>
          </View>
        </Pressable>

        <View style={styles.actionsRow}>
          {actionSlot !== undefined ? (
            actionSlot
          ) : (
            <FavouriteButton
              countryCode={navigationCode}
              countryName={country.commonName}
            />
          )}
          <AppIcon
            name="chevron-right"
            size={18}
            color={colors.textTertiary}
          />
        </View>
      </View>
    </AppCard>
  );
}

export const CountryCard = React.memo(CountryCardComponent);

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardPressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    minHeight: spacing.touchTargetMin,
  },
  pressed: {
    opacity: 0.88,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flagFrame: {
    width: 68,
    aspectRatio: 3 / 2,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: {
    fontSize: 26,
    lineHeight: 32,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  commonName: {
    flex: 1,
  },
  regionPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  metaList: {
    gap: 2,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    flex: 1,
  },
});

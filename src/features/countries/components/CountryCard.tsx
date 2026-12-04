import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { AppCard, AppIcon, AppText } from '@/components/ui';
import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  formatPopulation,
  getCountryDisplayCapital,
  getCountryDisplayRegion,
  resolveCountryFlagImageUrl,
} from '@/features/countries/utils/countryListUtils';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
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
    <AppCard padding={0} style={styles.card}>
      <View style={styles.cardInner}>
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
              styles.heroBanner,
              {
                backgroundColor: colors.surfaceMuted,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={styles.flagBackdrop}>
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
                  style={styles.flagFallback}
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
                      size={32}
                      color={colors.textSecondary}
                    />
                  )}
                </View>
              )}
            </View>

            <View
              style={[
                styles.regionOverlayPill,
                { backgroundColor: colors.primary },
              ]}
            >
              <AppText
                variant="caption"
                color={colors.textInverse}
                numberOfLines={1}
                style={styles.regionText}
              >
                {regionLabel}
              </AppText>
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.titleRow}>
              <View style={styles.nameColumn}>
                <AppText
                  variant="subtitle"
                  color={colors.textPrimary}
                  numberOfLines={1}
                >
                  {country.commonName}
                </AppText>
                {showOfficialName ? (
                  <AppText
                    variant="caption"
                    color={colors.textSecondary}
                    numberOfLines={1}
                  >
                    {country.officialName}
                  </AppText>
                ) : null}
              </View>

              <View
                style={[
                  styles.chevronBadge,
                  { backgroundColor: colors.secondaryLight },
                ]}
              >
                <AppIcon
                  name="chevron-right"
                  size={16}
                  color={colors.primaryDark}
                />
              </View>
            </View>

            <View
              style={[
                styles.metaFooter,
                { borderTopColor: colors.divider },
              ]}
            >
              <View style={styles.metaItem}>
                <AppIcon name="map-pin" size={14} color={colors.secondary} />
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
                <AppIcon name="users" size={14} color={colors.primary} />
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

        <View style={styles.floatingAction}>
          {actionSlot !== undefined ? (
            actionSlot
          ) : (
            <FavouriteButton
              countryCode={navigationCode}
              countryName={country.commonName}
            />
          )}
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
  cardInner: {
    position: 'relative',
    borderRadius: radius['2xl'],
    overflow: 'hidden',
  },
  cardPressable: {
    width: '100%',
    minHeight: spacing.touchTargetMin,
  },
  pressed: {
    opacity: 0.92,
  },
  heroBanner: {
    width: '100%',
    aspectRatio: 16 / 8,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagBackdrop: {
    width: '100%',
    height: '100%',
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
    fontSize: 48,
    lineHeight: 56,
  },
  regionOverlayPill: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  regionText: {
    fontWeight: '700',
  },
  floatingAction: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  nameColumn: {
    flex: 1,
    gap: 2,
  },
  chevronBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  metaItem: {
    flex: 1,
    minWidth: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    flex: 1,
  },
});

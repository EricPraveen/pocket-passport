import React from 'react';
import {
  Image,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import {
  AppButton,
  AppCard,
  AppDivider,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
} from '@/components/ui';
import { useGetCountryByCodeQuery } from '@/features/countries/api/countriesApi';
import { CompletedCountryAction } from '@/features/completed/components/CompletedCountryAction';
import { DetailInfoRow } from '@/features/countries/components/DetailInfoRow';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { FavouritesErrorBanner } from '@/features/favourites/components/FavouritesErrorBanner';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import {
  classifyCountryDetailsError,
  formatArea,
  formatCoordinatesDisplay,
  formatCurrencyDisplay,
  getCapitalsDisplay,
  getContinentsDisplay,
  getSubregionDisplay,
  resolveCoatOfArmsImageUrl,
  resolveSafeMapUrl,
} from '@/features/countries/utils/countryDetailsUtils';
import {
  formatPopulation,
  getCountryDisplayRegion,
  resolveCountryFlagImageUrl,
} from '@/features/countries/utils/countryListUtils';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

type Props = HomeStackScreenProps<'CountryDetails'>;

export function CountryDetailsScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { countryCode } = route.params;
  const { persistenceError, clearPersistenceError } = useFavourites();
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCountryByCodeQuery(countryCode);

  const [isManualRefreshing, setIsManualRefreshing] = React.useState(false);
  const [failedFlagUrl, setFailedFlagUrl] = React.useState<string | null>(
    null,
  );
  const [failedCoatUrl, setFailedCoatUrl] = React.useState<string | null>(
    null,
  );
  const [mapOpenFeedback, setMapOpenFeedback] = React.useState<string | null>(
    null,
  );

  const handleRetry = React.useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleRefresh = React.useCallback(async () => {
    if (isLoading || isFetching || isManualRefreshing) {
      return;
    }

    setIsManualRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [isFetching, isLoading, isManualRefreshing, refetch]);

  const handleGoBack = React.useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOpenMapUrl = React.useCallback(async (url: string) => {
    const safeUrl = resolveSafeMapUrl(url);
    if (!safeUrl) {
      return;
    }

    setMapOpenFeedback(null);
    try {
      const supported = await Linking.canOpenURL(safeUrl);
      if (!supported) {
        setMapOpenFeedback('Unable to open map links on this device.');
        return;
      }

      await Linking.openURL(safeUrl);
    } catch {
      setMapOpenFeedback('Unable to open the external map link right now.');
    }
  }, []);

  if (isLoading && !data) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredContainer}>
          <AppLoader message={`Loading ${countryCode} details...`} />
        </View>
      </AppScreen>
    );
  }

  if (!data) {
    const errorSummary = classifyCountryDetailsError(
      isError ? error : undefined,
      countryCode,
    );

    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredContainer}>
          <AppErrorState
            icon={errorSummary.icon}
            title={errorSummary.title}
            message={errorSummary.message}
            retryLabel="Retry"
            onRetry={handleRetry}
          />
          <AppButton
            title="Back to Home"
            variant="outline"
            leadingIcon="arrow-left"
            onPress={handleGoBack}
            style={styles.stateBackButton}
          />
        </View>
      </AppScreen>
    );
  }

  const flagImageUrl = resolveCountryFlagImageUrl(data.flagPngUrl);
  const showFlagImage =
    Boolean(flagImageUrl) && failedFlagUrl !== flagImageUrl;
  const flagAccessibilityLabel =
    data.flagAlt ?? `Flag of ${data.commonName}`;

  const coatOfArmsUrl = resolveCoatOfArmsImageUrl(data.coatOfArmsUrl);
  const showCoatOfArmsImage =
    Boolean(coatOfArmsUrl) && failedCoatUrl !== coatOfArmsUrl;

  const regionLabel = getCountryDisplayRegion(data.region);
  const subregionLabel = getSubregionDisplay(data.subregion);
  const capitalsLabel = getCapitalsDisplay(data.capitals, data.capital);
  const continentsLabel = getContinentsDisplay(data.continents);
  const populationLabel = formatPopulation(data.population);
  const areaLabel = formatArea(data.areaKm2);
  const coordinatesLabel = formatCoordinatesDisplay(data.coordinates);

  const googleMapsUrl = resolveSafeMapUrl(data.maps.googleMaps);
  const openStreetMapsUrl = resolveSafeMapUrl(data.maps.openStreetMaps);
  const hasMapLinks = Boolean(googleMapsUrl || openStreetMapsUrl);

  const codeLabels = [data.cca2, data.cca3]
    .map((code) => code.trim())
    .filter((code) => code.length > 0);
  const hasDistinctOfficialName =
    data.officialName.trim().length > 0 &&
    data.officialName.trim().toLowerCase() !==
      data.commonName.trim().toLowerCase();

  return (
    <AppScreen
      scrollable
      edges={['left', 'right']}
      contentContainerStyle={styles.screenContent}
      refreshControl={
        <RefreshControl
          refreshing={isManualRefreshing}
          onRefresh={() => void handleRefresh()}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.container}>
        {isError ? (
          <AppErrorState
            title="Refresh failed"
            message="Showing saved details while the connection could not be refreshed."
            retryLabel="Retry"
            onRetry={handleRetry}
            style={[
              styles.inlineErrorCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          />
        ) : null}

        <AppCard padding={0} style={styles.heroCard}>
          <View style={styles.heroInner}>
            <View
              style={[
                styles.flagFrame,
                {
                  borderBottomColor: colors.border,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              {showFlagImage && flagImageUrl ? (
                <Image
                  source={{ uri: flagImageUrl }}
                  resizeMode="contain"
                  onError={() => setFailedFlagUrl(flagImageUrl)}
                  accessible
                  accessibilityLabel={flagAccessibilityLabel}
                  style={styles.flagImage}
                />
              ) : (
                <View
                  style={styles.imageFallback}
                  accessible
                  accessibilityLabel={flagAccessibilityLabel}
                >
                  {data.flagEmoji ? (
                    <AppText variant="heading" style={styles.flagEmoji}>
                      {data.flagEmoji}
                    </AppText>
                  ) : (
                    <AppIcon
                      name="flag"
                      size={40}
                      color={colors.textSecondary}
                    />
                  )}
                </View>
              )}

              <View style={styles.heroOverlayControls}>
                <Pressable
                  onPress={handleGoBack}
                  accessibilityRole="button"
                  accessibilityLabel="Back to previous screen"
                  style={({ pressed }) => [
                    styles.heroBackButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                    pressed ? styles.pressedOpacity : undefined,
                  ]}
                >
                  <AppIcon
                    name="arrow-left"
                    size={18}
                    color={colors.textPrimary}
                  />
                </Pressable>

                <FavouriteButton
                  countryCode={data.cca2 || data.cca3 || countryCode}
                  countryName={data.commonName}
                  showLabel
                />
              </View>
            </View>

            <View style={styles.heroBody}>
              <View style={styles.headerMetaRow}>
                <View style={styles.headerBadgesGroup}>
                  {codeLabels.length > 0 ? (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <AppText variant="caption" color={colors.primaryDark}>
                        {codeLabels.join(' • ')}
                      </AppText>
                    </View>
                  ) : null}
                  {data.unMember === true ? (
                    <View
                      style={[
                        styles.neutralBadge,
                        { backgroundColor: colors.secondaryLight },
                      ]}
                    >
                      <AppText variant="caption" color={colors.primaryDark}>
                        UN Member
                      </AppText>
                    </View>
                  ) : null}
                  {data.independent === true ? (
                    <View
                      style={[
                        styles.neutralBadge,
                        { backgroundColor: colors.surfaceMuted },
                      ]}
                    >
                      <AppText variant="caption" color={colors.textSecondary}>
                        Independent
                      </AppText>
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={styles.titleGroup}>
                <AppText variant="heading">{data.commonName}</AppText>
                {hasDistinctOfficialName ? (
                  <AppText variant="subtitle" color={colors.textSecondary}>
                    {data.officialName}
                  </AppText>
                ) : null}
                <AppText variant="body" color={colors.textSecondary}>
                  {data.subregion
                    ? `${regionLabel} • ${subregionLabel}`
                    : regionLabel}
                </AppText>
              </View>

              {data.description ? (
                <AppText variant="body" color={colors.textSecondary}>
                  {data.description}
                </AppText>
              ) : null}

              <View style={styles.quickHighlightsRow}>
                <View
                  style={[
                    styles.highlightTile,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText variant="caption" color={colors.textSecondary}>
                    Capital
                  </AppText>
                  <AppText variant="label" numberOfLines={1}>
                    {capitalsLabel}
                  </AppText>
                </View>
                <View
                  style={[
                    styles.highlightTile,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText variant="caption" color={colors.textSecondary}>
                    Population
                  </AppText>
                  <AppText variant="label" numberOfLines={1}>
                    {populationLabel}
                  </AppText>
                </View>
              </View>

              <FavouritesErrorBanner
                message={persistenceError}
                onDismiss={clearPersistenceError}
              />

              <CompletedCountryAction
                countryCode={data.cca2 || data.cca3 || countryCode}
                countryName={data.commonName}
              />
            </View>
          </View>
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Overview
          </AppText>
          <DetailInfoRow label="Capital" value={capitalsLabel} icon="map-pin" />
          <AppDivider />
          <DetailInfoRow
            label="Population"
            value={populationLabel}
            icon="users"
          />
          <AppDivider />
          <DetailInfoRow label="Area" value={areaLabel} icon="maximize-2" />
          <AppDivider />
          <DetailInfoRow label="Region" value={regionLabel} icon="globe" />
          <AppDivider />
          <DetailInfoRow
            label="Subregion"
            value={subregionLabel}
            icon="compass"
          />
          <AppDivider />
          <DetailInfoRow
            label="Continents"
            value={continentsLabel}
            icon="map"
          />
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <AppText variant="subtitle" color={colors.textPrimary}>
              Languages
            </AppText>
            {data.languages.length > 0 ? (
              <AppText variant="caption" color={colors.textSecondary}>
                {data.languages.length}
              </AppText>
            ) : null}
          </View>
          {data.languages.length > 0 ? (
            <View style={styles.chipContainer}>
              {data.languages.map((language) => (
                <View
                  key={language}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText variant="caption" color={colors.textPrimary}>
                    {language}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <AppText variant="body" color={colors.textSecondary}>
              Language information unavailable
            </AppText>
          )}
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <AppText variant="subtitle" color={colors.textPrimary}>
              Currencies
            </AppText>
            {data.currencies.length > 0 ? (
              <AppText variant="caption" color={colors.textSecondary}>
                {data.currencies.length}
              </AppText>
            ) : null}
          </View>
          {data.currencies.length > 0 ? (
            <View style={styles.listStack}>
              {data.currencies.map((currency, index) => (
                <React.Fragment key={currency.code}>
                  {index > 0 ? <AppDivider /> : null}
                  <View style={styles.currencyRow}>
                    <AppIcon
                      name="credit-card"
                      size={16}
                      color={colors.primary}
                    />
                    <AppText
                      variant="body"
                      color={colors.textPrimary}
                      style={styles.flexText}
                    >
                      {formatCurrencyDisplay(currency)}
                    </AppText>
                  </View>
                </React.Fragment>
              ))}
            </View>
          ) : (
            <AppText variant="body" color={colors.textSecondary}>
              Currency information unavailable
            </AppText>
          )}
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <AppText variant="subtitle" color={colors.textPrimary}>
              Time Zones
            </AppText>
            {data.timezones.length > 0 ? (
              <AppText variant="caption" color={colors.textSecondary}>
                {data.timezones.length}
              </AppText>
            ) : null}
          </View>
          {data.timezones.length > 0 ? (
            <View style={styles.chipContainer}>
              {data.timezones.map((timezone) => (
                <View
                  key={timezone}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText variant="caption" color={colors.textPrimary}>
                    {timezone}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <AppText variant="body" color={colors.textSecondary}>
              Time zone information unavailable
            </AppText>
          )}
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Geography & Maps
          </AppText>
          <DetailInfoRow label="Region" value={regionLabel} icon="globe" />
          <AppDivider />
          <DetailInfoRow
            label="Subregion"
            value={subregionLabel}
            icon="navigation"
          />
          <AppDivider />
          <DetailInfoRow
            label="Continents"
            value={continentsLabel}
            icon="layers"
          />
          {coordinatesLabel ? (
            <>
              <AppDivider />
              <DetailInfoRow
                label="Coordinates"
                value={coordinatesLabel}
                icon="crosshair"
              />
            </>
          ) : null}
          {data.landlocked !== null ? (
            <>
              <AppDivider />
              <DetailInfoRow
                label="Landlocked"
                value={data.landlocked ? 'Yes' : 'No'}
                icon="anchor"
              />
            </>
          ) : null}
          <AppDivider />
          <DetailInfoRow
            label="Borders"
            value={
              data.borders.length > 0
                ? data.borders.join(', ')
                : 'No bordering countries listed'
            }
            icon="git-branch"
          />

          {hasMapLinks ? (
            <View style={styles.mapActions}>
              {googleMapsUrl ? (
                <AppButton
                  title="Open in Google Maps"
                  variant="accent"
                  leadingIcon="map-pin"
                  trailingIcon="external-link"
                  onPress={() => void handleOpenMapUrl(googleMapsUrl)}
                />
              ) : null}
              {openStreetMapsUrl ? (
                <AppButton
                  title="Open in OpenStreetMap"
                  variant="outline"
                  leadingIcon="map"
                  trailingIcon="external-link"
                  onPress={() => void handleOpenMapUrl(openStreetMapsUrl)}
                />
              ) : null}
              {mapOpenFeedback ? (
                <AppText variant="caption" color={colors.error}>
                  {mapOpenFeedback}
                </AppText>
              ) : null}
            </View>
          ) : (
            <AppText variant="caption" color={colors.textSecondary}>
              Official map links are unavailable for this country.
            </AppText>
          )}
        </AppCard>

        <AppCard style={styles.sectionCard}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Coat of Arms
          </AppText>
          {showCoatOfArmsImage && coatOfArmsUrl ? (
            <View
              style={[
                styles.coatOfArmsFrame,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <Image
                source={{ uri: coatOfArmsUrl }}
                resizeMode="contain"
                onError={() => setFailedCoatUrl(coatOfArmsUrl)}
                accessible
                accessibilityLabel={`Coat of arms of ${data.commonName}`}
                style={styles.coatOfArmsImage}
              />
            </View>
          ) : (
            <View style={styles.coatFallbackRow}>
              <View
                style={[
                  styles.coatFallbackBadge,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <AppIcon
                  name="shield"
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
              <AppText
                variant="body"
                color={colors.textSecondary}
                style={styles.flexText}
              >
                Coat of arms image is unavailable for this country.
              </AppText>
            </View>
          )}
        </AppCard>

        <AppButton
          title="Back to Countries"
          variant="outline"
          leadingIcon="arrow-left"
          onPress={handleGoBack}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  stateBackButton: {
    minWidth: 180,
  },
  screenContent: {
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 640,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  inlineErrorCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  sectionCard: {
    gap: spacing.sm,
  },
  heroCard: {
    width: '100%',
  },
  heroInner: {
    borderRadius: radius['2xl'],
    overflow: 'hidden',
  },
  flagFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['2xl'] + spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroOverlayControls: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  heroBackButton: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    width: spacing.touchTargetMin,
    height: spacing.touchTargetMin,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedOpacity: {
    opacity: 0.85,
  },
  heroBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  flagImage: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagEmoji: {
    fontSize: 56,
    lineHeight: 64,
  },
  quickHighlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  highlightTile: {
    flex: 1,
    minWidth: 130,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: 2,
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  headerBadgesGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  neutralBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  titleGroup: {
    gap: spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  listStack: {
    gap: spacing.xs,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  flexText: {
    flex: 1,
  },
  mapActions: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  coatOfArmsFrame: {
    width: 140,
    aspectRatio: 1,
    alignSelf: 'center',
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coatOfArmsImage: {
    width: '100%',
    height: '100%',
  },
  coatFallbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  coatFallbackBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

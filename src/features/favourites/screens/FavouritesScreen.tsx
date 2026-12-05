import React from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
} from '@/components/ui';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { FavouritesErrorBanner } from '@/features/favourites/components/FavouritesErrorBanner';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import { resolveFavouriteCountries } from '@/features/favourites/utils/favouritesUtils';
import type { FavouritesTabScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

function extractCountryKey(item: CountrySummary): string {
  return item.cca3 || item.cca2 || item.commonName;
}

export function FavouritesScreen({
  navigation,
}: FavouritesTabScreenProps): React.JSX.Element {
  const { colors } = useTheme();
  const {
    countryCodes,
    isLoading: isFavouritesLoading,
    isInitialized,
    loadError,
    persistenceError,
    reloadFavourites,
    clearPersistenceError,
  } = useFavourites();

  const {
    data: countries,
    isLoading: isCountriesLoading,
    isFetching: isCountriesFetching,
    isError: isCountriesError,
    refetch: refetchCountries,
  } = useGetAllCountriesQuery(undefined, {
    skip: !isInitialized || countryCodes.length === 0,
  });

  const [isManualRefreshing, setIsManualRefreshing] = React.useState(false);

  const { matchedCountries, unresolvedCodes } = React.useMemo(
    () => resolveFavouriteCountries(countries, countryCodes),
    [countries, countryCodes],
  );

  const handleSelectCountry = React.useCallback(
    (countryCode: string) => {
      navigation.navigate('HomeTab', {
        screen: 'CountryDetails',
        params: { countryCode },
      });
    },
    [navigation],
  );

  const handleExploreCountries = React.useCallback(() => {
    navigation.navigate('HomeTab', {
      screen: 'Home',
    });
  }, [navigation]);

  const handleRefresh = React.useCallback(async () => {
    if (isCountriesLoading || isCountriesFetching || isManualRefreshing) {
      return;
    }

    setIsManualRefreshing(true);
    try {
      await refetchCountries();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [
    isCountriesFetching,
    isCountriesLoading,
    isManualRefreshing,
    refetchCountries,
  ]);

  const renderFavouriteItem = React.useCallback(
    ({ item }: ListRenderItemInfo<CountrySummary>) => (
      <CountryCard country={item} onPress={handleSelectCountry} />
    ),
    [handleSelectCountry],
  );

  if (!isInitialized || isFavouritesLoading) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppLoader message="Loading saved favourites..." />
        </View>
      </AppScreen>
    );
  }

  if (loadError) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppErrorState
            title="Unable to load favourites"
            message={loadError}
            retryLabel="Retry"
            onRetry={() => void reloadFavourites()}
          />
        </View>
      </AppScreen>
    );
  }

  if (countryCodes.length === 0) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppEmptyState
            icon="heart"
            title="No favourites yet"
            message="You haven't saved any countries yet. Explore countries and tap the heart icon to add them here."
            actionLabel="Explore Countries"
            onAction={handleExploreCountries}
          />
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen edges={['left', 'right']} padded={false}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <View style={styles.headerRow}>
            <View style={styles.headerTitleGroup}>
              <AppText variant="heading">Saved Favourites</AppText>
              <AppText variant="body" color={colors.textSecondary}>
                Your shortlisted destinations stored locally on this device
              </AppText>
            </View>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: colors.secondaryLight,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppIcon name="heart" size={14} color={colors.error} />
              <AppText variant="label" color={colors.primaryDark}>
                {countryCodes.length}
              </AppText>
            </View>
          </View>

          <FavouritesErrorBanner
            message={persistenceError}
            onDismiss={clearPersistenceError}
          />
        </View>

        {isCountriesLoading && matchedCountries.length === 0 ? (
          <View style={styles.centeredState}>
            <AppLoader message="Loading country summaries..." />
          </View>
        ) : (
          <FlatList
            data={matchedCountries}
            keyExtractor={extractCountryKey}
            renderItem={renderFavouriteItem}
            contentContainerStyle={styles.listContent}
            initialNumToRender={10}
            refreshControl={
              <RefreshControl
                refreshing={isManualRefreshing}
                onRefresh={() => void handleRefresh()}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListFooterComponent={
              unresolvedCodes.length > 0 ? (
                <View style={styles.fallbackSection}>
                  {isCountriesError ? (
                    <AppCard style={styles.offlineBanner}>
                      <AppText variant="subtitle" color={colors.textPrimary}>
                        Country details unavailable offline
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary}>
                        Showing your saved country codes. You can still view
                        details when online or remove countries below.
                      </AppText>
                      <AppButton
                        title="Retry loading countries"
                        variant="outline"
                        leadingIcon="refresh-cw"
                        onPress={() => void refetchCountries()}
                      />
                    </AppCard>
                  ) : null}

                  {unresolvedCodes.map((code) => (
                    <AppCard key={code} padding="md" style={styles.fallbackCard}>
                      <View style={styles.fallbackRow}>
                        <Pressable
                          onPress={() => handleSelectCountry(code)}
                          accessibilityRole="button"
                          accessibilityLabel={`Open country details for ${code}`}
                          style={styles.fallbackPressable}
                        >
                          <View
                            style={[
                              styles.codeBadge,
                              { backgroundColor: colors.primaryLight },
                            ]}
                          >
                            <AppIcon
                              name="globe"
                              size={18}
                              color={colors.primary}
                            />
                          </View>
                          <View style={styles.fallbackText}>
                            <AppText variant="label">{code}</AppText>
                            <AppText
                              variant="caption"
                              color={colors.textSecondary}
                            >
                              Saved country • Tap to open details
                            </AppText>
                          </View>
                        </Pressable>

                        <FavouriteButton countryCode={code} />
                      </View>
                    </AppCard>
                  ))}
                </View>
              ) : undefined
            }
          />
        )}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  headerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerTitleGroup: {
    flex: 1,
    gap: 2,
  },
  countBadge: {
    flexDirection: 'row',
    gap: spacing.xs,
    minWidth: 44,
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  fallbackSection: {
    gap: spacing.md,
  },
  offlineBanner: {
    gap: spacing.sm,
  },
  fallbackCard: {
    width: '100%',
  },
  fallbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fallbackPressable: {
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
  fallbackText: {
    flex: 1,
    gap: 2,
  },
});

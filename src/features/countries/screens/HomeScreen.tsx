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
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppScreen,
  AppText,
  ThemeToggleButton,
} from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import { CountrySearchBar } from '@/features/countries/components/CountrySearchBar';
import { RegionFilterChips } from '@/features/countries/components/RegionFilterChips';
import { useCountriesSearch } from '@/features/countries/hooks/useCountriesSearch';
import type { CountrySummary } from '@/features/countries/types/country.types';
import { extractRestCountriesErrorMessage } from '@/features/countries/utils/countryMappers';
import { FavouritesErrorBanner } from '@/features/favourites/components/FavouritesErrorBanner';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

type Props = HomeStackScreenProps<'Home'>;

function getHomeErrorMessage(error: unknown): string {
  const extracted = extractRestCountriesErrorMessage(error);
  if (extracted.includes('EXPO_PUBLIC_REST_COUNTRIES_API_KEY')) {
    return 'Country service API key is not configured. Set EXPO_PUBLIC_REST_COUNTRIES_API_KEY in .env and try again.';
  }

  return 'Unable to load countries. Please check your connection and try again.';
}

function extractCountryKey(item: CountrySummary): string {
  return item.cca3 || item.cca2 || item.commonName;
}

export function HomeScreen({ navigation }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const { persistenceError, clearPersistenceError } = useFavourites();
  const {
    data: countries,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllCountriesQuery();

  const [isManualRefreshing, setIsManualRefreshing] = React.useState(false);

  const {
    searchQuery,
    debouncedQuery,
    selectedRegion,
    filteredCountries,
    totalCount,
    hasActiveQuery,
    hasActiveFilters,
    setSearchQuery,
    setSelectedRegion,
    clearSearch,
    resetFilters,
  } = useCountriesSearch(countries);

  const hasLoadedCountries = totalCount > 0;
  const trimmedQuery = debouncedQuery.trim();
  const showInitialLoading = isLoading && !hasLoadedCountries;
  const showFullScreenError = isError && !hasLoadedCountries;
  const showEmptyState =
    !showInitialLoading &&
    !showFullScreenError &&
    filteredCountries.length === 0;

  const handleSelectCountry = React.useCallback(
    (countryCode: string) => {
      navigation.navigate('CountryDetails', { countryCode });
    },
    [navigation],
  );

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

  const handleRetry = React.useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleLogout = React.useCallback(() => {
    void logout();
  }, [logout]);

  const handleResetToAllRegions = React.useCallback(() => {
    setSelectedRegion('All');
  }, [setSelectedRegion]);

  const renderCountryItem = React.useCallback(
    ({ item }: ListRenderItemInfo<CountrySummary>) => (
      <CountryCard country={item} onPress={handleSelectCountry} />
    ),
    [handleSelectCountry],
  );

  const countLabel = React.useMemo(() => {
    if (!hasLoadedCountries) {
      return null;
    }

    if (hasActiveFilters) {
      return `${filteredCountries.length} of ${totalCount}`;
    }

    return `${totalCount} ${totalCount === 1 ? 'country' : 'countries'}`;
  }, [
    filteredCountries.length,
    hasActiveFilters,
    hasLoadedCountries,
    totalCount,
  ]);

  const emptyStateConfig = React.useMemo(() => {
    if (hasActiveQuery && selectedRegion !== 'All') {
      return {
        icon: 'search' as const,
        message: `No countries match "${trimmedQuery}" in ${selectedRegion}. Clear your search or reset filters.`,
        actionLabel: 'Reset filters',
        onAction: resetFilters,
      };
    }

    if (selectedRegion !== 'All') {
      return {
        icon: 'globe' as const,
        message: `No countries found in ${selectedRegion}. Select All to view every region.`,
        actionLabel: 'Show all regions',
        onAction: handleResetToAllRegions,
      };
    }

    if (hasActiveQuery) {
      return {
        icon: 'search' as const,
        message: `No countries match "${trimmedQuery}". Try another name, capital, or region.`,
        actionLabel: 'Clear search',
        onAction: clearSearch,
      };
    }

    return {
      icon: 'globe' as const,
      message:
        'No countries were returned right now. Pull down or retry to reload.',
      actionLabel: 'Retry',
      onAction: handleRetry,
    };
  }, [
    clearSearch,
    handleResetToAllRegions,
    handleRetry,
    hasActiveQuery,
    resetFilters,
    selectedRegion,
    trimmedQuery,
  ]);

  return (
    <AppScreen edges={['left', 'right']} padded={false}>
      <View style={styles.container}>
        <View
          style={[
            styles.headerSection,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.brandRow}>
            <View style={styles.brandLeft}>
              <View
                style={[
                  styles.brandBadge,
                  { backgroundColor: colors.secondaryLight },
                ]}
              >
                <AppIcon name="compass" size={17} color={colors.primary} />
              </View>
              <AppText variant="label" color={colors.primaryDark}>
                Pocket Passport
              </AppText>
              {user ? (
                <AppText variant="caption" color={colors.textSecondary}>
                  • Hi, {user.firstName}
                </AppText>
              ) : null}
            </View>

            <View style={styles.headerActions}>
              <ThemeToggleButton />
              <Pressable
                onPress={handleLogout}
                accessibilityRole="button"
                accessibilityLabel="Sign out"
                style={({ pressed }) => [
                  styles.logoutButton,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  pressed
                    ? { backgroundColor: colors.surfaceMuted }
                    : undefined,
                ]}
              >
                <AppIcon
                  name="log-out"
                  size={18}
                  color={colors.textPrimary}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <AppText variant="heading">Explore the World</AppText>
            <AppText variant="body" color={colors.textSecondary}>
              Discover countries and explore new destinations
            </AppText>
          </View>

          <CountrySearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClear={clearSearch}
            disabled={showInitialLoading}
          />

          <RegionFilterChips
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
            disabled={showInitialLoading}
          />

          <View style={styles.discoveryHeader}>
            <AppText variant="subtitle" color={colors.textPrimary}>
              Discover Countries
            </AppText>
            {countLabel ? (
              <View
                style={[
                  styles.countPill,
                  {
                    backgroundColor: colors.secondaryLight,
                    borderColor: colors.border,
                  },
                ]}
              >
                <AppText variant="caption" color={colors.primaryDark}>
                  {countLabel}
                </AppText>
              </View>
            ) : null}
          </View>

          <FavouritesErrorBanner
            message={persistenceError}
            onDismiss={clearPersistenceError}
          />
        </View>

        <View style={styles.body}>
          {showInitialLoading ? (
            <View style={styles.centeredState}>
              <AppLoader message="Loading countries..." />
            </View>
          ) : showFullScreenError ? (
            <View style={styles.centeredState}>
              <AppErrorState
                title="Unable to load countries"
                message={getHomeErrorMessage(error)}
                retryLabel="Retry"
                onRetry={handleRetry}
              />
            </View>
          ) : showEmptyState ? (
            <View style={styles.centeredState}>
              <AppEmptyState
                icon={emptyStateConfig.icon}
                title="No countries found"
                message={emptyStateConfig.message}
                actionLabel={emptyStateConfig.actionLabel}
                onAction={emptyStateConfig.onAction}
              />
            </View>
          ) : (
            <FlatList
              data={filteredCountries}
              keyExtractor={extractCountryKey}
              renderItem={renderCountryItem}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              initialNumToRender={12}
              maxToRenderPerBatch={12}
              windowSize={7}
              ListHeaderComponent={
                isError && hasLoadedCountries ? (
                  <View style={styles.inlineErrorBanner}>
                    <AppErrorState
                      title="Refresh failed"
                      message={getHomeErrorMessage(error)}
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
                  </View>
                ) : undefined
              }
              refreshControl={
                <RefreshControl
                  refreshing={isManualRefreshing}
                  onRefresh={() => void handleRefresh()}
                  tintColor={colors.primary}
                  colors={[colors.primary]}
                />
              }
            />
          )}
        </View>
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: spacing.touchTargetMin,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
  },
  titleBlock: {
    gap: 4,
    paddingTop: spacing.xs,
  },
  discoveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
  },
  countPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  body: {
    flex: 1,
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
  inlineErrorBanner: {
    marginBottom: spacing.xs,
  },
  inlineErrorCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
});

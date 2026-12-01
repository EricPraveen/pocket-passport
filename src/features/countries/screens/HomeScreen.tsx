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
} from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import { CountrySearchBar } from '@/features/countries/components/CountrySearchBar';
import { FavouritesErrorBanner } from '@/features/favourites/components/FavouritesErrorBanner';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import type { CountrySummary } from '@/features/countries/types/country.types';
import {
  filterCountriesByName,
  sortCountriesAlphabetically,
} from '@/features/countries/utils/countryListUtils';
import { extractRestCountriesErrorMessage } from '@/features/countries/utils/countryMappers';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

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

  const [searchQuery, setSearchQuery] = React.useState('');
  const [isManualRefreshing, setIsManualRefreshing] = React.useState(false);

  const sortedCountries = React.useMemo(
    () => (countries ? sortCountriesAlphabetically(countries) : []),
    [countries],
  );

  const filteredCountries = React.useMemo(
    () => filterCountriesByName(sortedCountries, searchQuery),
    [sortedCountries, searchQuery],
  );

  const hasLoadedCountries = sortedCountries.length > 0;
  const trimmedQuery = searchQuery.trim();
  const hasActiveSearch = trimmedQuery.length > 0;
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

  const handleClearSearch = React.useCallback(() => {
    setSearchQuery('');
  }, []);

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

    if (hasActiveSearch) {
      return `${filteredCountries.length} of ${sortedCountries.length}`;
    }

    return `${sortedCountries.length} ${
      sortedCountries.length === 1 ? 'country' : 'countries'
    }`;
  }, [
    filteredCountries.length,
    hasActiveSearch,
    hasLoadedCountries,
    sortedCountries.length,
  ]);

  return (
    <AppScreen edges={['left', 'right']} padded={false}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <View style={styles.brandRow}>
            <View style={styles.brandLeft}>
              <View style={styles.brandBadge}>
                <AppIcon name="globe" size={16} color={colors.primary} />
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

            <Pressable
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Sign out"
              style={({ pressed }) => [
                styles.logoutButton,
                pressed ? styles.pressedButton : undefined,
              ]}
            >
              <AppIcon name="log-out" size={18} color={colors.textSecondary} />
            </Pressable>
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
            onClear={handleClearSearch}
            disabled={showInitialLoading}
          />

          <View style={styles.discoveryHeader}>
            <AppText variant="subtitle" color={colors.textPrimary}>
              Discover Countries
            </AppText>
            {countLabel ? (
              <AppText variant="caption" color={colors.textSecondary}>
                {countLabel}
              </AppText>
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
                icon={hasActiveSearch ? 'search' : 'globe'}
                title="No countries found"
                message={
                  hasActiveSearch
                    ? `No countries match "${trimmedQuery}". Try another name or clear your search.`
                    : 'No countries were returned right now. Pull down or retry to reload.'
                }
                actionLabel={hasActiveSearch ? 'Clear search' : 'Retry'}
                onAction={hasActiveSearch ? handleClearSearch : handleRetry}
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
                      style={styles.inlineErrorCard}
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
    backgroundColor: colors.background,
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
  brandBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    minWidth: spacing.touchTargetMin,
    minHeight: spacing.touchTargetMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  pressedButton: {
    backgroundColor: colors.surfaceMuted,
  },
  titleBlock: {
    gap: 2,
  },
  discoveryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

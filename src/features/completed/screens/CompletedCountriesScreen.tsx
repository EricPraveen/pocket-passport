import React from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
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
  ConfirmDialog,
  PersistenceErrorBanner,
} from '@/components/ui';
import { CompletedCountryByCodeCard } from '@/features/completed/components/CompletedCountryByCodeCard';
import { RemoveCompletedButton } from '@/features/completed/components/RemoveCompletedButton';
import { useCompletedCountries } from '@/features/completed/hooks/useCompletedCountries';
import {
  formatCompletedCountLabel,
  resolveCompletedCountries,
} from '@/features/completed/utils/completedUtils';
import { useGetAllCountriesQuery } from '@/features/countries/api/countriesApi';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { CountrySummary } from '@/features/countries/types/country.types';
import type { CompletedTabScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

interface PendingRemovalTarget {
  countryCode: string;
  countryName: string;
}

function extractCountryKey(item: CountrySummary): string {
  return item.cca3 || item.cca2 || item.commonName;
}

export function CompletedCountriesScreen({
  navigation,
}: CompletedTabScreenProps): React.JSX.Element {
  const { colors } = useTheme();
  const {
    countryCodes,
    completedCount,
    isLoading: isCompletedLoading,
    isInitialized,
    loadError,
    persistenceError,
    isPending,
    removeCompleted,
    reloadCompleted,
    clearPersistenceError,
  } = useCompletedCountries();

  const {
    data: countries,
    isLoading: isCountriesLoading,
    isFetching: isCountriesFetching,
    refetch: refetchCountries,
  } = useGetAllCountriesQuery(undefined, {
    skip: !isInitialized || countryCodes.length === 0,
  });

  const [isManualRefreshing, setIsManualRefreshing] = React.useState(false);
  const [pendingRemoval, setPendingRemoval] =
    React.useState<PendingRemovalTarget | null>(null);

  const { matchedCountries, unresolvedCodes } = React.useMemo(
    () => resolveCompletedCountries(countries, countryCodes),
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

  const handleRequestRemove = React.useCallback(
    (target: PendingRemovalTarget) => {
      setPendingRemoval(target);
    },
    [],
  );

  const handleCancelRemove = React.useCallback(() => {
    setPendingRemoval(null);
  }, []);

  const handleConfirmRemove = React.useCallback(async () => {
    if (!pendingRemoval) {
      return;
    }

    await removeCompleted(pendingRemoval.countryCode);
    setPendingRemoval(null);
  }, [pendingRemoval, removeCompleted]);

  const renderCompletedItem = React.useCallback(
    ({ item }: ListRenderItemInfo<CountrySummary>) => {
      const code = item.cca2.trim() || item.cca3.trim() || item.commonName;
      return (
        <CountryCard
          country={item}
          onPress={handleSelectCountry}
          actionSlot={
            <RemoveCompletedButton
              countryCode={code}
              countryName={item.commonName}
              disabled={isPending(code)}
              onPress={handleRequestRemove}
            />
          }
        />
      );
    },
    [handleRequestRemove, handleSelectCountry, isPending],
  );

  if (!isInitialized || isCompletedLoading) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppLoader message="Loading completed countries..." />
        </View>
      </AppScreen>
    );
  }

  if (loadError) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppErrorState
            title="Unable to load completed countries"
            message={loadError}
            retryLabel="Retry"
            onRetry={() => void reloadCompleted()}
          />
        </View>
      </AppScreen>
    );
  }

  if (completedCount === 0) {
    return (
      <AppScreen edges={['left', 'right']} padded={false}>
        <View style={styles.centeredState}>
          <AppEmptyState
            icon="check-circle"
            title="No Completed Countries Yet"
            message="You haven't marked any countries as completed. Explore countries and mark them as completed after visiting them."
            actionLabel="Explore Countries"
            onAction={handleExploreCountries}
          />
        </View>
      </AppScreen>
    );
  }

  const countSummaryLabel = formatCompletedCountLabel(completedCount);
  const isConfirmingRemoval = pendingRemoval
    ? isPending(pendingRemoval.countryCode)
    : false;

  return (
    <AppScreen edges={['left', 'right']} padded={false}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <View style={styles.headerRow}>
            <View style={styles.headerTitleGroup}>
              <AppText variant="heading">Completed Countries</AppText>
              <AppText variant="body" color={colors.success}>
                {countSummaryLabel}
              </AppText>
            </View>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: colors.successBackground,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppIcon name="check-circle" size={14} color={colors.success} />
              <AppText variant="label" color={colors.success}>
                {completedCount}
              </AppText>
            </View>
          </View>

          <PersistenceErrorBanner
            message={persistenceError}
            onDismiss={clearPersistenceError}
            dismissAccessibilityLabel="Dismiss completed countries save error"
          />
        </View>

        {isCountriesLoading && matchedCountries.length === 0 && unresolvedCodes.length === 0 ? (
          <View style={styles.centeredState}>
            <AppLoader message="Loading country details..." />
          </View>
        ) : (
          <FlatList
            data={matchedCountries}
            keyExtractor={extractCountryKey}
            renderItem={renderCompletedItem}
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
                  {unresolvedCodes.map((code) => (
                    <CompletedCountryByCodeCard
                      key={code}
                      countryCode={code}
                      isRemoving={isPending(code)}
                      onSelectCountry={handleSelectCountry}
                      onRequestRemove={handleRequestRemove}
                    />
                  ))}
                </View>
              ) : undefined
            }
          />
        )}

        <ConfirmDialog
          visible={pendingRemoval !== null}
          title="Remove Completed Country?"
          message={`Are you sure you want to remove ${pendingRemoval?.countryName ?? pendingRemoval?.countryCode ?? 'this country'} from your completed countries? This country will no longer appear in your Completed list.`}
          cancelLabel="Cancel"
          confirmLabel="Remove"
          icon="trash-2"
          destructive
          isConfirming={isConfirmingRemoval}
          onCancel={handleCancelRemove}
          onConfirm={() => void handleConfirmRemove()}
        />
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
});

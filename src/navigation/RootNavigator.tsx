import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppLoader, AppScreen } from '@/components/ui';
import { restoreAuthSession } from '@/features/auth/services/authSession';
import { selectAuthStatus } from '@/features/auth/state/authSlice';
import { loadCompletedCountriesFromStorage } from '@/features/completed/services/completedSession';
import { loadFavouritesFromStorage } from '@/features/favourites/services/favouritesSession';
import { AuthStack } from '@/navigation/stacks/AuthStack';
import { MainStack } from '@/navigation/stacks/MainStack';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

/**
 * Root navigation gate controlled by Redux authentication state:
 * - `initializing`: displays a loading screen while checking SecureStore & `/auth/me`
 * - `unauthenticated`: displays `AuthStack`
 * - `authenticated`: displays `MainStack` (bottom tabs + nested stacks)
 */
export function RootNavigator(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);

  React.useEffect(() => {
    void restoreAuthSession(dispatch);
    void loadFavouritesFromStorage(dispatch);
    void loadCompletedCountriesFromStorage(dispatch);
  }, [dispatch]);

  if (status === 'initializing') {
    return (
      <AppScreen>
        <View style={styles.loadingContainer}>
          <AppLoader message="Restoring your session..." />
        </View>
      </AppScreen>
    );
  }

  if (status === 'authenticated') {
    return <MainStack />;
  }

  return <AuthStack />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppCard,
  AppEmptyState,
  AppScreen,
  AppText,
} from '@/components/ui';
import type { FavouritesTabScreenProps } from '@/navigation/types/navigation.types';
import { colors, spacing } from '@/theme';

export function FavouritesScreen(
  _props: FavouritesTabScreenProps,
): React.JSX.Element {
  return (
    <AppScreen
      scrollable
      edges={['left', 'right']}
      contentContainerStyle={styles.screenContent}
    >
      <View style={styles.container}>
        <AppText variant="title">Favourites</AppText>
        <AppCard>
          <AppEmptyState
            icon="heart"
            title="No saved favourites yet"
            message="Favourites persistence and saved country cards will be implemented in Issue #13."
          />
        </AppCard>
        <AppText variant="caption" color={colors.textSecondary} align="center">
          Favourites tab navigation placeholder
        </AppText>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 520,
    gap: spacing.lg,
  },
});

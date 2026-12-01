import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppIcon,
  AppScreen,
  AppText,
} from '@/components/ui';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

type Props = HomeStackScreenProps<'CountryDetails'>;

export function CountryDetailsScreen({
  route,
  navigation,
}: Props): React.JSX.Element {
  const { countryCode } = route.params;

  return (
    <AppScreen
      scrollable
      edges={['left', 'right']}
      contentContainerStyle={styles.screenContent}
    >
      <View style={styles.container}>
        <AppCard style={styles.card}>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <AppIcon name="map-pin" size={20} color={colors.primary} />
            </View>
            <AppText variant="title">Country Details</AppText>
          </View>

          <AppText variant="body" color={colors.textSecondary}>
            Received country identifier parameter:
          </AppText>
          <View style={styles.codePill}>
            <AppText variant="subtitle" color={colors.primaryDark}>
              {countryCode}
            </AppText>
          </View>
          <AppText variant="body" color={colors.textSecondary}>
            Country Details receives only the country code via navigation params
            and will fetch its own details from REST Countries in Issue #12.
          </AppText>

          <AppButton
            title="Back to Home"
            variant="outline"
            leadingIcon="arrow-left"
            onPress={() => navigation.goBack()}
          />
        </AppCard>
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
  },
  card: {
    gap: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
});

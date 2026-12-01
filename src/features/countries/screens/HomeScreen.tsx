import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppIcon,
  AppScreen,
  AppText,
} from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { HomeStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

const DEV_SAMPLE_COUNTRY_CODE = 'LKA';

type Props = HomeStackScreenProps<'Home'>;

export function HomeScreen({ navigation }: Props): React.JSX.Element {
  const { user, logout } = useAuth();

  return (
    <AppScreen
      scrollable
      edges={['left', 'right']}
      contentContainerStyle={styles.screenContent}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <AppIcon name="globe" size={22} color={colors.primary} />
          </View>
          <AppText variant="title">
            {user ? `Welcome, ${user.firstName}` : 'Explore Countries'}
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            Home discovery placeholder. Country list, Smart Search, and REST
            Countries data will be added in upcoming issues.
          </AppText>
        </View>

        <AppCard style={styles.card}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Navigation & Session Controls
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            Test typed Home-to-Details navigation using a development-only
            country code ({DEV_SAMPLE_COUNTRY_CODE}).
          </AppText>
          <AppButton
            title={`Open Sample Details (${DEV_SAMPLE_COUNTRY_CODE})`}
            variant="primary"
            trailingIcon="arrow-right"
            onPress={() =>
              navigation.navigate('CountryDetails', {
                countryCode: DEV_SAMPLE_COUNTRY_CODE,
              })
            }
          />
          <AppButton
            title="Sign Out"
            variant="outline"
            leadingIcon="log-out"
            onPress={() => void logout()}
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
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  card: {
    gap: spacing.md,
  },
});

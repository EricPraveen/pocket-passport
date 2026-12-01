import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppIcon,
  AppScreen,
  AppText,
} from '@/components/ui';
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

type Props = AuthStackScreenProps<'Register'>;

export function RegisterScreen({ navigation }: Props): React.JSX.Element {
  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <AppIcon name="user-plus" size={22} color={colors.primary} />
          </View>
          <AppText variant="heading">Create Account</AppText>
          <AppText variant="body" color={colors.textSecondary}>
            Registration screen placeholder. Input validation and simulated
            registration will be added in upcoming issues.
          </AppText>
        </View>

        <AppCard style={styles.card}>
          <AppButton
            title="Back to Sign In"
            variant="outline"
            leadingIcon="arrow-left"
            onPress={() => navigation.navigate('Login')}
          />
        </AppCard>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 480,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: spacing.md,
  },
});

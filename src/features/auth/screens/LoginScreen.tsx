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
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

type Props = AuthStackScreenProps<'Login'>;

export function LoginScreen({ navigation }: Props): React.JSX.Element {
  const { error, restorationErrorType, restoreSession } = useAuth();

  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <AppIcon name="log-in" size={22} color={colors.primary} />
          </View>
          <AppText variant="heading">Sign In</AppText>
          <AppText variant="body" color={colors.textSecondary}>
            DummyJSON authentication and session restoration are connected.
            Login form UI and input validation will be implemented in Issue #8.
          </AppText>
        </View>

        <AppCard style={styles.card}>
          {error ? (
            <AppText variant="caption" color={colors.error}>
              {error}
            </AppText>
          ) : null}
          {restorationErrorType === 'network' ? (
            <AppButton
              title="Retry Saved Session"
              variant="primary"
              leadingIcon="refresh-cw"
              onPress={() => void restoreSession()}
            />
          ) : null}
          <AppButton
            title="Go to Register"
            variant="secondary"
            leadingIcon="user-plus"
            onPress={() => navigation.navigate('Register')}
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

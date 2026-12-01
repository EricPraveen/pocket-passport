import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppIcon,
  AppScreen,
  AppText,
} from '@/components/ui';
import { useDevAuthFlow } from '@/navigation/DevAuthFlowContext';
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { colors, radius, spacing } from '@/theme';

type Props = AuthStackScreenProps<'Login'>;

export function LoginScreen({ navigation }: Props): React.JSX.Element {
  const { enterMainFlow } = useDevAuthFlow();

  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.badge}>
            <AppIcon name="log-in" size={22} color={colors.primary} />
          </View>
          <AppText variant="heading">Sign In</AppText>
          <AppText variant="body" color={colors.textSecondary}>
            Authentication flow placeholder. Login form and DummyJSON
            integration will be added in upcoming issues.
          </AppText>
        </View>

        <AppCard style={styles.card}>
          <AppButton
            title="Go to Register"
            variant="secondary"
            leadingIcon="user-plus"
            onPress={() => navigation.navigate('Register')}
          />
          <AppButton
            title="Preview Main Flow (Dev)"
            variant="primary"
            leadingIcon="compass"
            onPress={enterMainFlow}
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

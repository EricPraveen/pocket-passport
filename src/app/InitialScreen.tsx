import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppDivider,
  AppIcon,
  AppInput,
  AppLoader,
  AppScreen,
  AppText,
} from '@/components/ui';
import { baseApi } from '@/services/api/baseApi';
import {
  incrementVerificationDispatch,
  resetVerificationDispatch,
} from '@/store/devVerificationSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

export function InitialScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const [sampleText, setSampleText] = useState('');
  const [showErrorPreview, setShowErrorPreview] = useState(false);

  const dispatch = useAppDispatch();
  const dispatchCount = useAppSelector(
    (state) => state.devVerification.dispatchCount,
  );
  const isApiRegistered = useAppSelector((state) =>
    Boolean(state[baseApi.reducerPath]),
  );

  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View
              style={[
                styles.logoBadge,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <AppIcon name="compass" size={22} color={colors.primary} />
            </View>
            <AppText variant="heading">Pocket Passport</AppText>
          </View>
          <AppText variant="body" color={colors.textSecondary}>
            Shared theme tokens, reusable UI primitives, and Redux foundation.
          </AppText>
        </View>

        <AppCard style={styles.card}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Redux & RTK Query Status
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            RTK Query reducer ({baseApi.reducerPath}):{' '}
            {isApiRegistered ? 'Registered' : 'Not registered'}
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            Verified dispatches: {dispatchCount}
          </AppText>
          <View style={styles.buttonGroup}>
            <AppButton
              title="Verify Redux Dispatch"
              variant="primary"
              leadingIcon="check-circle"
              onPress={() => dispatch(incrementVerificationDispatch())}
            />
            <AppButton
              title="Reset Dispatch Count"
              variant="outline"
              leadingIcon="rotate-ccw"
              disabled={dispatchCount === 0}
              onPress={() => dispatch(resetVerificationDispatch())}
            />
          </View>
        </AppCard>

        <AppCard style={styles.card}>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Text Input & Validation State
          </AppText>
          <AppInput
            label="Sample Field"
            placeholder="Type here to test input styling"
            value={sampleText}
            onChangeText={setSampleText}
            leadingIcon="edit-3"
            trailingIcon={sampleText.length > 0 ? 'x' : undefined}
            onTrailingPress={
              sampleText.length > 0 ? () => setSampleText('') : undefined
            }
            trailingAccessibilityLabel="Clear input text"
            error={showErrorPreview ? 'Example validation error message.' : undefined}
          />

          <AppDivider spacingSize="md" />

          <AppText variant="subtitle" color={colors.textPrimary}>
            Button Variants & States
          </AppText>
          <View style={styles.buttonGroup}>
            <AppButton
              title={showErrorPreview ? 'Hide Input Error' : 'Preview Input Error'}
              variant="primary"
              leadingIcon="alert-circle"
              onPress={() => setShowErrorPreview((prev) => !prev)}
            />
            <AppButton
              title="Secondary Action"
              variant="secondary"
              leadingIcon="layers"
              onPress={() => undefined}
            />
            <AppButton
              title="Outline Action"
              variant="outline"
              trailingIcon="arrow-right"
              onPress={() => undefined}
            />
            <AppButton
              title="Disabled Action"
              variant="primary"
              disabled
              onPress={() => undefined}
            />
          </View>
        </AppCard>

        <AppCard>
          <AppText variant="subtitle" color={colors.textPrimary}>
            Loading Indicator
          </AppText>
          <AppLoader size="small" message="Loading state preview" />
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: spacing.md,
  },
  buttonGroup: {
    gap: spacing.sm,
  },
});

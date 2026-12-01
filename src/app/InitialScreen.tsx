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
import { colors, radius, spacing } from '@/theme';

export function InitialScreen(): React.JSX.Element {
  const [sampleText, setSampleText] = useState('');
  const [showErrorPreview, setShowErrorPreview] = useState(false);

  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <AppIcon name="compass" size={22} color={colors.primary} />
            </View>
            <AppText variant="heading">Pocket Passport</AppText>
          </View>
          <AppText variant="body" color={colors.textSecondary}>
            Shared theme tokens and reusable UI primitives showcase.
          </AppText>
        </View>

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
    backgroundColor: colors.primaryLight,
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

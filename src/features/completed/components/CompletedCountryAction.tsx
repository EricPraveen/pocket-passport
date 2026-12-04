import React from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  ConfirmDialog,
  PersistenceErrorBanner,
} from '@/components/ui';
import { useCompletedCountries } from '@/features/completed/hooks/useCompletedCountries';
import { spacing, useTheme } from '@/theme';

export interface CompletedCountryActionProps {
  countryCode: string;
  countryName?: string;
}

/**
 * Interactive button bar on Country Details for marking a visited country
 * as completed and removing it with confirmation.
 */
export function CompletedCountryAction({
  countryCode,
  countryName,
}: CompletedCountryActionProps): React.JSX.Element {
  const { colors } = useTheme();
  const {
    isCompleted,
    isPending,
    persistenceError,
    markAsCompleted,
    removeCompleted,
    clearPersistenceError,
  } = useCompletedCountries();
  const [showRemoveConfirm, setShowRemoveConfirm] = React.useState(false);

  const normalizedCode = countryCode.trim().toUpperCase();
  const displayName = countryName?.trim() || normalizedCode || 'this country';
  const completed = isCompleted(normalizedCode);
  const pending = isPending(normalizedCode);
  const isDisabled = pending || normalizedCode.length === 0;

  const handleMarkCompleted = React.useCallback(() => {
    if (!isDisabled && !completed) {
      void markAsCompleted(normalizedCode);
    }
  }, [completed, isDisabled, markAsCompleted, normalizedCode]);

  const handleAlreadyCompletedPress = React.useCallback(() => {
    // No-op when already completed so repeated presses never duplicate entries.
  }, []);

  const handleRequestRemove = React.useCallback(() => {
    if (!isDisabled && completed) {
      setShowRemoveConfirm(true);
    }
  }, [completed, isDisabled]);

  const handleCancelRemove = React.useCallback(() => {
    setShowRemoveConfirm(false);
  }, []);

  const handleConfirmRemove = React.useCallback(async () => {
    await removeCompleted(normalizedCode);
    setShowRemoveConfirm(false);
  }, [normalizedCode, removeCompleted]);

  return (
    <View style={styles.container}>
      {!completed ? (
        <AppButton
          title="Mark as Completed"
          variant="primary"
          leadingIcon="check-circle"
          loading={pending}
          disabled={isDisabled}
          onPress={handleMarkCompleted}
          accessibilityLabel={`Mark ${displayName} as Completed`}
        />
      ) : (
        <View style={styles.completedActionsRow}>
          <AppButton
            title="Already Completed"
            variant="secondary"
            leadingIcon="check-circle"
            onPress={handleAlreadyCompletedPress}
            accessibilityLabel={`${displayName} is already completed`}
            style={[
              styles.completedStatusButton,
              {
                backgroundColor: colors.successBackground,
                borderColor: colors.success,
              },
            ]}
            textStyle={{ color: colors.success }}
          />
          <AppButton
            title="Remove"
            variant="outline"
            leadingIcon="trash-2"
            loading={pending}
            disabled={isDisabled}
            onPress={handleRequestRemove}
            accessibilityLabel={`Remove ${displayName} from completed countries`}
            style={styles.removeButton}
          />
        </View>
      )}

      <PersistenceErrorBanner
        message={persistenceError}
        onDismiss={clearPersistenceError}
        dismissAccessibilityLabel="Dismiss completed countries save error"
      />

      <ConfirmDialog
        visible={showRemoveConfirm}
        title="Remove Completed Country?"
        message={`Are you sure you want to remove ${displayName} from your completed countries? This country will no longer appear in your Completed list.`}
        cancelLabel="Cancel"
        confirmLabel="Remove"
        icon="trash-2"
        destructive
        isConfirming={pending}
        onCancel={handleCancelRemove}
        onConfirm={() => void handleConfirmRemove()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  completedActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  completedStatusButton: {
    flex: 1,
    minWidth: 168,
  },
  removeButton: {
    minWidth: 120,
  },
});

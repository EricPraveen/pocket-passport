import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

import { AppButton } from './AppButton';
import { AppIcon, type FeatherIconName } from './AppIcon';
import { AppText } from './AppText';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel?: string;
  confirmLabel?: string;
  icon?: FeatherIconName;
  destructive?: boolean;
  isConfirming?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Reusable accessible confirmation modal supporting both Light and Dark themes.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  icon = 'alert-triangle',
  destructive = false,
  isConfirming = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps): React.JSX.Element {
  const { colors } = useTheme();
  const accentColor = destructive ? colors.error : colors.primary;
  const badgeBgColor = destructive
    ? colors.errorBackground
    : colors.primaryLight;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={isConfirming ? undefined : onCancel}
      statusBarTranslucent
    >
      <View
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        accessibilityViewIsModal
      >
        <Pressable
          style={styles.backdropDismissArea}
          onPress={isConfirming ? undefined : onCancel}
          disabled={isConfirming}
          accessibilityRole="button"
          accessibilityLabel={`Dismiss ${title} dialog`}
        />

        <View
          style={[
            styles.dialogCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: badgeBgColor }]}>
            <AppIcon name={icon} size={22} color={accentColor} />
          </View>

          <AppText variant="title" style={styles.title}>
            {title}
          </AppText>

          <AppText
            variant="body"
            color={colors.textSecondary}
            style={styles.message}
          >
            {message}
          </AppText>

          <View style={styles.actionsRow}>
            <AppButton
              title={cancelLabel}
              variant="outline"
              disabled={isConfirming}
              onPress={onCancel}
              style={styles.actionButton}
            />
            <AppButton
              title={confirmLabel}
              variant="primary"
              loading={isConfirming}
              disabled={isConfirming}
              onPress={onConfirm}
              style={[
                styles.actionButton,
                destructive
                  ? {
                      backgroundColor: colors.error,
                      borderColor: colors.error,
                    }
                  : undefined,
              ]}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  backdropDismissArea: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionButton: {
    flex: 1,
  },
});

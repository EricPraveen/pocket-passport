import React from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import { colors, radius, spacing } from '@/theme';

export interface FavouriteButtonProps {
  countryCode: string;
  countryName?: string;
  showLabel?: boolean;
  disabled?: boolean;
}

/**
 * Reusable favourite toggle button shared across Home country cards,
 * Country Details, and Favourites list items.
 */
export function FavouriteButton({
  countryCode,
  countryName,
  showLabel = false,
  disabled = false,
}: FavouriteButtonProps): React.JSX.Element {
  const { isFavourite, isPending, toggleFavourite } = useFavourites();
  const favourite = isFavourite(countryCode);
  const pending = isPending(countryCode);
  const isDisabled = disabled || pending || countryCode.trim().length === 0;

  const subject = countryName?.trim() || countryCode.trim().toUpperCase();
  const accessibilityLabel = favourite
    ? `Remove ${subject} from favourites`
    : `Add ${subject} to favourites`;

  const handlePress = React.useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.();
      if (!isDisabled) {
        void toggleFavourite(countryCode);
      }
    },
    [countryCode, isDisabled, toggleFavourite],
  );

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: favourite, disabled: isDisabled }}
      style={({ pressed }) => [
        styles.button,
        showLabel ? styles.labeledButton : styles.iconOnlyButton,
        favourite ? styles.activeButton : styles.inactiveButton,
        pressed && !isDisabled ? styles.pressedButton : undefined,
        isDisabled ? styles.disabledButton : undefined,
      ]}
    >
      <View style={styles.contentRow}>
        <View style={favourite ? styles.activeHeartFill : undefined}>
          <AppIcon
            name="heart"
            size={18}
            color={favourite ? colors.error : colors.textSecondary}
          />
        </View>
        {showLabel ? (
          <AppText
            variant="caption"
            color={favourite ? colors.error : colors.textPrimary}
            style={styles.labelText}
          >
            {favourite ? 'Saved' : 'Save'}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: spacing.touchTargetMin,
    minWidth: spacing.touchTargetMin,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOnlyButton: {
    width: spacing.touchTargetMin,
    height: spacing.touchTargetMin,
  },
  labeledButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  inactiveButton: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
  },
  activeButton: {
    backgroundColor: colors.errorBackground,
    borderColor: colors.error,
  },
  pressedButton: {
    opacity: 0.8,
  },
  disabledButton: {
    opacity: 0.55,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  activeHeartFill: {
    transform: [{ scale: 1.05 }],
  },
  labelText: {
    fontWeight: '600',
  },
});

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import { AppIcon } from '@/components/ui';
import { CompletedCountriesScreen } from '@/features/completed/screens/CompletedCountriesScreen';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { HomeStack } from '@/navigation/stacks/HomeStack';
import type { BottomTabParamList } from '@/navigation/types/navigation.types';
import { shadows, spacing, typography, useTheme } from '@/theme';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const TAB_ICON_SIZE = 21;

export function BottomTabNavigator(): React.JSX.Element {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          minHeight: 64,
          paddingTop: spacing.xs,
          paddingBottom: spacing.sm,
          ...shadows.sm,
        },
        tabBarItemStyle: {
          minHeight: spacing.touchTargetMin,
          paddingVertical: 2,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontWeight: '700',
        },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarAccessibilityLabel: 'Home tab',
          tabBarIcon: ({ color }) => (
            <AppIcon name="compass" size={TAB_ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          tabBarAccessibilityLabel: 'Favourites tab',
          tabBarIcon: ({ color }) => (
            <AppIcon name="heart" size={TAB_ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="CompletedTab"
        component={CompletedCountriesScreen}
        options={{
          title: 'Completed',
          headerTitle: 'Completed Countries',
          tabBarAccessibilityLabel: 'Completed tab',
          tabBarIcon: ({ color }) => (
            <AppIcon name="check-circle" size={TAB_ICON_SIZE} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

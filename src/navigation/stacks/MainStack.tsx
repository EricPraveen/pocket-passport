import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { BottomTabNavigator } from '@/navigation/tabs/BottomTabNavigator';
import type { MainStackParamList } from '@/navigation/types/navigation.types';
import { colors } from '@/theme';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainStack(): React.JSX.Element {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
    </Stack.Navigator>
  );
}

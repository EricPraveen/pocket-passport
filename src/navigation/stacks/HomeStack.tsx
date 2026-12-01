import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { CountryDetailsScreen } from '@/features/countries/screens/CountryDetailsScreen';
import { HomeScreen } from '@/features/countries/screens/HomeScreen';
import type { HomeStackParamList } from '@/navigation/types/navigation.types';
import { colors } from '@/theme';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Pocket Passport' }}
      />
      <Stack.Screen
        name="CountryDetails"
        component={CountryDetailsScreen}
        options={{ title: 'Country Details' }}
      />
    </Stack.Navigator>
  );
}

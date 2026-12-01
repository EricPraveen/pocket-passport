import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { InitialScreen } from './src/app/InitialScreen';

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <InitialScreen />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

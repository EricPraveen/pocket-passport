import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { InitialScreen } from '@/app/InitialScreen';
import { ThemeProvider } from '@/theme';

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <InitialScreen />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

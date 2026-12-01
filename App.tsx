import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { InitialScreen } from '@/app/InitialScreen';
import { ReduxProvider } from '@/app/providers/ReduxProvider';
import { ThemeProvider } from '@/theme';

export default function App(): React.JSX.Element {
  return (
    <ReduxProvider>
      <SafeAreaProvider>
        <ThemeProvider>
          <InitialScreen />
        </ThemeProvider>
      </SafeAreaProvider>
    </ReduxProvider>
  );
}

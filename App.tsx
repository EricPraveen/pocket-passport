import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppShell } from '@/app/AppShell';
import { ReduxProvider } from '@/app/providers/ReduxProvider';

export default function App(): React.JSX.Element {
  return (
    <ReduxProvider>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </ReduxProvider>
  );
}

import React, { useMemo, useState } from 'react';

import { DevAuthFlowProvider } from '@/navigation/DevAuthFlowContext';
import { AuthStack } from '@/navigation/stacks/AuthStack';
import { MainStack } from '@/navigation/stacks/MainStack';

/**
 * Root navigation gate between unauthenticated (`AuthStack`) and
 * authenticated (`MainStack`) flows.
 *
 * Temporary Issue #5 note: `isAuthenticated` currently uses local React state
 * strictly to preview both navigation flows. In Issues #6–#7, this state will
 * be driven by the authenticated Redux session selector (`useAppSelector`).
 */
export function RootNavigator(): React.JSX.Element {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const authFlowValue = useMemo(
    () => ({
      isAuthenticated,
      enterMainFlow: () => setIsAuthenticated(true),
      returnToAuthFlow: () => setIsAuthenticated(false),
    }),
    [isAuthenticated],
  );

  return (
    <DevAuthFlowProvider value={authFlowValue}>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </DevAuthFlowProvider>
  );
}

import React, { createContext, useContext } from 'react';

export interface DevAuthFlowContextValue {
  isAuthenticated: boolean;
  enterMainFlow: () => void;
  returnToAuthFlow: () => void;
}

const DevAuthFlowContext = createContext<DevAuthFlowContextValue | null>(null);

export interface DevAuthFlowProviderProps {
  value: DevAuthFlowContextValue;
  children: React.ReactNode;
}

/**
 * Temporary development-only context for switching between Auth and Main
 * navigation flows in Issue #5 before real session state is implemented.
 */
export function DevAuthFlowProvider({
  value,
  children,
}: DevAuthFlowProviderProps): React.JSX.Element {
  return (
    <DevAuthFlowContext.Provider value={value}>
      {children}
    </DevAuthFlowContext.Provider>
  );
}

export function useDevAuthFlow(): DevAuthFlowContextValue {
  const context = useContext(DevAuthFlowContext);
  if (!context) {
    throw new Error('useDevAuthFlow must be used inside DevAuthFlowProvider');
  }
  return context;
}

import React, { createContext, useContext } from 'react';

interface MainShellContextValue {
  inMainShell: boolean;
  setScrollTopAction: (action: (() => void) | null) => void;
  setScrollTopVisible: (visible: boolean) => void;
}

const MainShellContext = createContext<MainShellContextValue>({
  inMainShell: false,
  setScrollTopAction: () => undefined,
  setScrollTopVisible: () => undefined,
});

export function MainShellProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: MainShellContextValue;
}) {
  return <MainShellContext.Provider value={value}>{children}</MainShellContext.Provider>;
}

export function useMainShell() {
  return useContext(MainShellContext);
}

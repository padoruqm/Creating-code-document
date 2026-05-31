import React from 'react';
import { PaperProvider } from 'react-native-paper';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getPaperTheme } from './paper-theme';

export function MaterialProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme() ?? 'dark';
  const theme = getPaperTheme(scheme);

  return <PaperProvider theme={theme}>{children}</PaperProvider>;
}

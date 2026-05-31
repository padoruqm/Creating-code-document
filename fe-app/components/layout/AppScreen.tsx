import React from 'react';
import { StyleSheet, ViewStyle, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainShell } from './MainShellContext';

interface AppScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  /** Không dùng SafeAreaView — dùng khi screen tự quản lý safe area */
  noSafeArea?: boolean;
}

export function AppScreen({ children, style, noSafeArea = false }: AppScreenProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { inMainShell } = useMainShell();

  const containerStyle = [styles.base, { backgroundColor: C.background }, style];

  if (noSafeArea || inMainShell) {
    return <View style={containerStyle}>{children}</View>;
  }

  return <SafeAreaView style={containerStyle}>{children}</SafeAreaView>;
}

const styles = StyleSheet.create({
  base: { flex: 1 },
});

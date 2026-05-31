import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface LoadingViewProps {
  message?: string;
  overlay?: boolean;
}

export function LoadingView({ message, overlay = false }: LoadingViewProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View
      style={[
        styles.container,
        overlay && { ...StyleSheet.absoluteFillObject, backgroundColor: C.background + 'CC' },
        !overlay && { flex: 1, backgroundColor: 'transparent' },
      ]}
    >
      <ActivityIndicator size="large" color={C.primary} />
      {message ? (
        <Text style={[styles.text, { color: C.textMuted }]}>{message}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', gap: 12, zIndex: 99 },
  text: { fontSize: 14, marginTop: 4 },
});

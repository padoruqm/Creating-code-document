import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface AuthFormCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function AuthFormCard({ children, style }: AuthFormCardProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={[styles.card, { backgroundColor: 'transparent', borderColor: C.border }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xs,
    gap: Spacing.md,
  },
});

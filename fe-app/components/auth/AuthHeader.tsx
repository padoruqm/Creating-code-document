import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <Text style={[styles.appName, { color: C.primary }]}>AI DOC GENERATOR</Text>
      <Text style={[styles.title, { color: C.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.sub, { color: C.textMuted }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingBottom: Spacing.md, gap: 8 },
  appName: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  title: { fontSize: 29, fontWeight: '800', textAlign: 'center', lineHeight: 36 },
  sub: { fontSize: 14, textAlign: 'center', lineHeight: 21, maxWidth: 420 },
});

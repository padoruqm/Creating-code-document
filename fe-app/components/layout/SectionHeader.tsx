import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SectionHeaderProps {
  title: string;
  rightNode?: React.ReactNode;
}

export function SectionHeader({ title, rightNode }: SectionHeaderProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: C.textMuted }]}>{title.toUpperCase()}</Text>
      {rightNode}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  title: { fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1 },
});

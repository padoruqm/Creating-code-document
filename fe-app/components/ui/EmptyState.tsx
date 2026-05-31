import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = 'chatbubbles-outline', title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={64} color={C.textMuted} style={{ opacity: 0.4 }} />
      <Text style={[styles.title, { color: C.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.sub, { color: C.textMuted }]}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="primary" style={{ marginTop: Spacing.md }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 12 },
  title: { fontSize: FontSize.lg, fontWeight: '600', textAlign: 'center' },
  sub:   { fontSize: FontSize.sm, textAlign: 'center', lineHeight: 20 },
});

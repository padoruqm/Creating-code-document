import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Có lỗi xảy ra. Vui lòng thử lại.', onRetry }: ErrorStateProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  return (
    <View style={styles.container}>
      <Ionicons name="alert-circle-outline" size={56} color={C.error} style={{ opacity: 0.7 }} />
      <Text style={[styles.msg, { color: C.text }]}>{message}</Text>
      {onRetry ? (
        <Button label="Thử lại" onPress={onRetry} variant="secondary" style={{ marginTop: Spacing.sm }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 12 },
  msg: { fontSize: FontSize.md, textAlign: 'center', lineHeight: 22 },
});

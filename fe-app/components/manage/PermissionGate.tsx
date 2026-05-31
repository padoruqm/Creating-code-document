import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePermissionStore } from '@/store/permission-store';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface PermissionGateProps {
  code: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGate({ code, children, fallback }: PermissionGateProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const hasPermission = usePermissionStore((state) => state.hasPermission(code));

  if (hasPermission) return <>{children}</>;
  if (fallback) return <>{fallback}</>;

  return (
    <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
      <Text style={[styles.title, { color: C.text }]}>Không có quyền truy cập</Text>
      <Text style={[styles.message, { color: C.textMuted }]}>
        Bạn không có quyền `{code}` để sử dụng chức năng này.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  message: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});

import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNetworkStore } from '@/store/network-store';

export function GlobalApiSpinner() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const showSpinner = useNetworkStore((state) => state.showSpinner);

  if (!showSpinner) {
    return null;
  }

  return (
    <View style={[styles.overlay, { backgroundColor: `${C.background}CC` }]} pointerEvents="auto">
      <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={[styles.title, { color: C.text }]}>Đang xử lý dữ liệu</Text>
        {/* <Text style={[styles.caption, { color: C.textMuted }]}>Hệ thống đang gọi API...</Text> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 24,
    padding: Spacing.lg,
  },
  card: {
    minWidth: 220,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: '800',
    textAlign: 'center',
  },
  caption: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
});

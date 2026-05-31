import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Portal } from 'react-native-paper';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useToastStore, type ToastType } from '@/store/toast-store';

function iconByType(type: ToastType): keyof typeof Ionicons.glyphMap {
  switch (type) {
    case 'success':
      return 'checkmark-circle';
    case 'error':
      return 'alert-circle';
    case 'warning':
      return 'warning';
    default:
      return 'information-circle';
  }
}

export function GlobalToast() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { visible, title, message, type, duration, hideToast } = useToastStore();

  useEffect(() => {
    if (!visible) {
      return;
    }

    const timer = setTimeout(() => {
      hideToast();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, hideToast, visible]);

  if (!visible) {
    return null;
  }

  const tone = type === 'success'
    ? C.success
    : type === 'error'
      ? C.error
      : type === 'warning'
        ? C.warning
        : C.primary;

  return (
    <Portal>
      <View pointerEvents="box-none" style={styles.root}>
        <Pressable onPress={hideToast} style={[styles.card, { backgroundColor: C.card, borderColor: tone }]}>
          <View style={[styles.iconWrap, { backgroundColor: `${tone}18` }]}>
            <Ionicons name={iconByType(type)} size={18} color={tone} />
          </View>
          <View style={styles.content}>
            {title ? <Text style={[styles.title, { color: C.text }]}>{title}</Text> : null}
            <Text style={[styles.message, { color: C.textMuted }]}>{message}</Text>
          </View>
        </Pressable>
      </View>
    </Portal>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 14,
    left: 12,
    right: 12,
    zIndex: 10000,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  message: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});

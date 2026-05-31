import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ErrorStateScreenProps {
  code: '404' | '500';
  title: string;
  message: string;
}

export function ErrorStateScreen({ code, title, message }: ErrorStateScreenProps) {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const isServerError = code === '500';

  return (
    <AppScreen>
      <View style={styles.container}>
        <View style={[styles.iconWrap, { backgroundColor: (isServerError ? C.error : C.primary) + '18' }]}>
          <Ionicons
            name={isServerError ? 'warning-outline' : 'compass-outline'}
            size={44}
            color={isServerError ? C.error : C.primary}
          />
        </View>
        <Text style={[styles.code, { color: C.textMuted }]}>{code}</Text>
        <Text style={[styles.title, { color: C.text }]}>{title}</Text>
        <Text style={[styles.message, { color: C.textMuted }]}>{message}</Text>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={() => router.replace('/home-chat')}
          style={[styles.button, { backgroundColor: C.primary }]}
        >
          <Text style={styles.buttonText}>Quay về trang chủ</Text>
        </TouchableOpacity>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  iconWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    fontSize: FontSize.sm,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 320,
  },
  button: {
    marginTop: Spacing.sm,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  buttonText: {
    color: '#fff',
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});

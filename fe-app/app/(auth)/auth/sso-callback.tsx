import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthFormCard } from '@/components/auth/AuthFormCard';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth-store';

export default function SsoCallbackScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { applySession } = useAuthStore();
  const params = useLocalSearchParams<{ data?: string | string[]; sso_error?: string | string[] }>();

  const [errorMessage, setErrorMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const resolveParam = (value?: string | string[]) => {
      if (Array.isArray(value)) return value[0];
      return value;
    };

    const processSso = async () => {
      const ssoError = resolveParam(params.sso_error);
      if (ssoError) {
        if (!cancelled) {
          setErrorMessage(decodeURIComponent(ssoError));
          setIsProcessing(false);
        }
        return;
      }

      const data = resolveParam(params.data);
      if (!data) {
        if (!cancelled) {
          setErrorMessage('Không nhận được dữ liệu từ SSO. Vui lòng thử lại.');
          setIsProcessing(false);
        }
        return;
      }

      try {
        const user = authService.parseSsoPayload(data);
        await applySession(user);

        if (!cancelled) {
          router.replace('/home-chat');
        }
      } catch {
        if (!cancelled) {
          setErrorMessage('Lỗi xử lý đăng nhập SSO. Vui lòng thử lại.');
          setIsProcessing(false);
        }
      }
    };

    processSso();

    return () => {
      cancelled = true;
    };
  }, [applySession, params.data, params.sso_error]);

  return (
    <AuthShell>
      <AuthHeader title="GITHUB SSO" subtitle="Đồng bộ phiên đăng nhập từ backend" />

      <AuthFormCard>
        {isProcessing ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={C.primary} />
            <Text style={[styles.statusTitle, { color: C.text }]}>Đang xử lý đăng nhập GitHub...</Text>
            <Text style={[styles.statusText, { color: C.textMuted }]}>
            App đang nhận token và đồng bộ quyền truy cập từ backend.
            </Text>
          </View>
        ) : (
          <View style={styles.center}>
            <View style={[styles.errorBadge, { backgroundColor: C.error + '14', borderColor: C.error + '38' }]}>
              <Text style={[styles.errorLabel, { color: C.error }]}>SSO THẤT BẠI</Text>
            </View>
            <Text style={[styles.statusTitle, { color: C.text }]}>Không thể đăng nhập bằng GitHub</Text>
            <Text style={[styles.statusText, { color: C.textMuted }]}>{errorMessage}</Text>
            <Button label="Quay lại đăng nhập" onPress={() => router.replace('/auth/login')} fullWidth />
          </View>
        )}
      </AuthFormCard>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
  },
  statusTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusText: {
    fontSize: FontSize.sm,
    lineHeight: 22,
    textAlign: 'center',
  },
  errorBadge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  errorLabel: {
    fontSize: FontSize.xs,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});

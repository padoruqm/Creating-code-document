import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TextInput } from 'react-native-paper';

import { AuthFormCard } from '@/components/auth/AuthFormCard';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { AuthShell } from '@/components/auth/AuthShell';
import { AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth-store';

export default function LoginScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const { login, isLoading, isLoggedIn, isHydrated } = useAuthStore();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSsoLoading, setIsSsoLoading] = useState(false);

  const handleLogin = async () => {
    setErrorMessage('');

    if (!userName.trim()) {
      setErrorMessage('Tài khoản không được để trống');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Mật khẩu không được để trống');
      return;
    }

    const res = await login(userName.trim(), password);
    if (res.ok) {
      router.replace('/home-chat');
      return;
    }

    setErrorMessage(res.message || 'Thông tin đăng nhập không chính xác');
  };

  const handleSsoLogin = async () => {
    setErrorMessage('');
    setIsSsoLoading(true);

    try {
      await Linking.openURL(authService.getSsoLoginUrl());
    } catch (error: any) {
      setErrorMessage(error?.message ?? 'Không thể mở đăng nhập github lúc này.');
    } finally {
      setIsSsoLoading(false);
    }
  };

  if (isHydrated && isLoggedIn) {
    return <Redirect href="/home-chat" />;
  }

  return (
    <AuthShell>
      <AuthHeader title="ĐĂNG NHẬP" subtitle="Chào mừng trở lại với AI Doc Generator" />

      <AuthFormCard>
        {errorMessage ? (
          <View style={[styles.alert, { backgroundColor: C.error + '14', borderColor: C.error + '40' }]}>
            <Text style={[styles.alertText, { color: C.error }]}>{errorMessage}</Text>
          </View>
        ) : null}

        <AppTextField
          label="Tài khoản"
          value={userName}
          onChangeText={setUserName}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Nhập tài khoản"
        />

        <AppTextField
          label="Mật khẩu"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPass}
          placeholder="Nhập mật khẩu"
          right={(
            <TextInput.Icon
              icon={showPass ? 'eye-off-outline' : 'eye-outline'}
              forceTextInputFocus={false}
              onPress={() => setShowPass((prev) => !prev)}
            />
          )}
        />

        <TouchableOpacity
          onPress={() => router.push('/auth/forgot-password')}
          style={styles.linkInline}
        >
          <Text style={[styles.linkText, { color: C.primary }]}>Quên mật khẩu?</Text>
        </TouchableOpacity>

        <Button label="Đăng nhập" onPress={handleLogin} loading={isLoading} fullWidth />

        <Button
          label="Đăng nhập bằng GitHub"
          onPress={handleSsoLogin}
          loading={isSsoLoading}
          variant="secondary"
          fullWidth
          icon={<Ionicons name="logo-github" size={18} color={C.text} />}
        />

      </AuthFormCard>

      <View style={styles.guestRow}>
        <View style={[styles.divider, { backgroundColor: C.border }]} />
        <Text style={[styles.orText, { color: C.textMuted }]}>hoặc</Text>
        <View style={[styles.divider, { backgroundColor: C.border }]} />
      </View>

      <Button
        label="Dùng thử không cần đăng nhập"
        onPress={() => router.replace('/home-chat')}
        variant="ghost"
        fullWidth
      />

      <View style={styles.registerRow}>
        <Text style={{ color: C.textMuted, fontSize: FontSize.sm }}>Chưa có tài khoản? </Text>
        <TouchableOpacity onPress={() => router.push('/auth/register')}>
          <Text style={{ color: C.primary, fontSize: FontSize.sm, fontWeight: '700' }}>Đăng ký</Text>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  linkInline: {
    alignSelf: 'flex-end',
  },
  linkText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  alert: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  alertText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    lineHeight: 20,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

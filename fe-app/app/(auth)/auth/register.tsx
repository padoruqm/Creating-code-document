import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { TextInput } from 'react-native-paper';

import { AuthFormCard } from '@/components/auth/AuthFormCard';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { AuthShell } from '@/components/auth/AuthShell';
import { AppCheckboxField, AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth.service';
import { showSuccess } from '@/utils/toast';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [agree, setAgree] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [form, setForm] = useState({
    userName: '',
    email: '',
    password: '',
    confirm: '',
  });

  const update = (key: keyof typeof form) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (!form.userName.trim()) return 'Tên đăng nhập không được để trống.';
    if (form.userName.trim().length < 3) return 'Tên đăng nhập tối thiểu 3 ký tự.';
    if (!form.email.trim()) return 'Email không được để trống.';
    if (!EMAIL_REGEX.test(form.email.trim())) return 'Email không đúng định dạng.';
    if (!form.password) return 'Mật khẩu không được để trống.';
    if (form.password.length < 3) return 'Mật khẩu tối thiểu 3 ký tự.';
    if (!form.confirm) return 'Xác nhận mật khẩu không được để trống.';
    if (form.password !== form.confirm) return 'Mật khẩu xác nhận không khớp.';
    if (!agree) return 'Bạn cần đồng ý với điều khoản sử dụng.';
    return '';
  };

  const handleRegister = async () => {
    const message = validate();
    setErrorMessage(message);
    if (message) {
      return;
    }

    setLoading(true);
    const res = await authService.register(
      form.userName.trim(),
      form.email.trim(),
      form.password,
      form.confirm
    );
    setLoading(false);

    if (!res.IsError) {
      showSuccess('Đăng ký tài khoản thành công');
      setTimeout(() => {
        router.replace('/auth/login');
      }, 500);
      return;
    }

    setErrorMessage(res.Message || 'Thông tin đăng ký không hợp lệ');
  };

  return (
    <AuthShell>
      <AuthHeader title="ĐĂNG KÝ TÀI KHOẢN" subtitle="Tạo tài khoản mới để sử dụng hệ thống" />

      <AuthFormCard>
        {errorMessage ? (
          <View style={[styles.alert, { backgroundColor: C.error + '14', borderColor: C.error + '40' }]}>
            <Text style={[styles.alertText, { color: C.error }]}>{errorMessage}</Text>
          </View>
        ) : null}

        <AppTextField
          label="Tên đăng nhập"
          value={form.userName}
          onChangeText={update('userName')}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Nhập tên đăng nhập"
        />

        <AppTextField
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="email@example.com"
        />

        <AppTextField
          label="Mật khẩu"
          value={form.password}
          onChangeText={update('password')}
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

        <AppTextField
          label="Xác nhận mật khẩu"
          value={form.confirm}
          onChangeText={update('confirm')}
          secureTextEntry={!showPass}
          placeholder="Nhập lại mật khẩu"
        />

        <AppCheckboxField
          label="Tôi đồng ý với đều khoản sử dụng"
          checked={agree}
          onChange={setAgree}
        />

        <Button label="Đăng ký" onPress={handleRegister} loading={loading} fullWidth />
      </AuthFormCard>

      <View style={styles.loginRow}>
        <Text style={{ color: C.textMuted, fontSize: FontSize.sm }}>Đã có tải khoản? </Text>
        <TouchableOpacity onPress={() => router.push('/auth/login')}>
          <Text style={{ color: C.primary, fontSize: FontSize.sm, fontWeight: '700' }}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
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
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

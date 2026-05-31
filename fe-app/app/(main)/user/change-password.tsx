import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TextInput } from 'react-native-paper';

import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { userService } from '@/services/user.service';
import { encryptPassword } from '@/utils/crypto';
import { showError, showSuccess } from '@/utils/toast';

export default function UserChangePasswordScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const updateField = (key: keyof typeof form) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (!form.oldPassword.trim()) return 'Vui lòng nhập mật khẩu hiện tại.';
    if (!form.newPassword.trim()) return 'Vui lòng nhập mật khẩu mới.';
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/.test(form.newPassword)) {
      return 'Mật khẩu mới phải tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.';
    }
    if (!form.confirmPassword.trim()) return 'Vui lòng nhập xác nhận mật khẩu.';
    if (form.newPassword !== form.confirmPassword) return 'Mật khẩu xác nhận không khớp.';
    if (form.oldPassword === form.newPassword) return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      showError(error);
      return;
    }

    setLoading(true);
    const response = await userService.changePassword({
      OldHashPassword: encryptPassword(form.oldPassword),
      NewHashPassword: encryptPassword(form.newPassword),
      ConfirmHashPassword: encryptPassword(form.confirmPassword),
    });
    setLoading(false);

    if (response.IsError) {
      showError(response.Message || 'Không thể đổi mật khẩu.');
      return;
    }

    setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    showSuccess(response.Message || 'Đổi mật khẩu thành công.');
  };

  return (
    <AppScreen>
      <AppHeader title="Đổi mật khẩu" showBack />
      <View style={styles.container}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.title, { color: C.text }]}>Cập nhật thông tin bảo mật</Text>
          <Text style={[styles.desc, { color: C.textMuted }]}>
            Mật khẩu mới cần tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.
          </Text>

          <AppTextField
            label="Mật khẩu hiện tại"
            value={form.oldPassword}
            onChangeText={updateField('oldPassword')}
            secureTextEntry={!showOld}
            right={(
              <TextInput.Icon
                icon={showOld ? 'eye-off-outline' : 'eye-outline'}
                forceTextInputFocus={false}
                onPress={() => setShowOld((prev) => !prev)}
              />
            )}
          />

          <AppTextField
            label="Mật khẩu mới"
            value={form.newPassword}
            onChangeText={updateField('newPassword')}
            secureTextEntry={!showNew}
            right={(
              <TextInput.Icon
                icon={showNew ? 'eye-off-outline' : 'eye-outline'}
                forceTextInputFocus={false}
                onPress={() => setShowNew((prev) => !prev)}
              />
            )}
          />

          <AppTextField
            label="Xác nhận mật khẩu mới"
            value={form.confirmPassword}
            onChangeText={updateField('confirmPassword')}
            secureTextEntry={!showConfirm}
            right={(
              <TextInput.Icon
                icon={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                forceTextInputFocus={false}
                onPress={() => setShowConfirm((prev) => !prev)}
              />
            )}
          />

          <Button label="Lưu mật khẩu mới" onPress={handleSubmit} loading={loading} fullWidth />
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.md,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  desc: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});

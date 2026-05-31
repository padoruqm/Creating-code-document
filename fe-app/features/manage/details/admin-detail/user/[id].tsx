import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppCheckboxField } from '@/components/material';
import { LoadingView } from '@/components/ui/LoadingView';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FormField } from '@/components/form/FormField';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { userService } from '@/services/user.service';
import { encryptPassword } from '@/utils/crypto';
import type { SaveUserRequest } from '@/models/user';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminUserDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [useCustomPassword, setUseCustomPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [form, setForm] = useState<SaveUserRequest>({
    Id: isNew ? undefined : id,
    UserName: '',
    FullName: '',
    Email: '',
    PhoneNumber: '',
    Address: '',
    IsActive: true,
    IsAdmin: false,
    IsLock: false,
    PasswordBasedOn: 1,
  });

  useEffect(() => {
    const load = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await userService.getUserById(id);
      if (!response.IsError && response.Data) {
        setForm({
          Id: response.Data.Id,
          UserName: response.Data.UserName,
          FullName: response.Data.FullName ?? '',
          Email: response.Data.Email ?? '',
          PhoneNumber: response.Data.PhoneNumber ?? '',
          Address: response.Data.Address ?? '',
          IsActive: response.Data.IsActive ?? true,
          IsAdmin: response.Data.IsAdmin ?? false,
          IsLock: response.Data.IsLock ?? false,
          PasswordBasedOn: 1,
        });
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải thông tin người dùng.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew]);

  const updateField = (key: keyof SaveUserRequest) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateBool = (key: keyof SaveUserRequest) => (value: boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.UserName?.trim()) {
      Alert.alert('Lỗi', 'Tên đăng nhập là bắt buộc.');
      return;
    }

    if (useCustomPassword && (!newPassword || newPassword !== confirmPassword)) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp.');
      return;
    }

    const payload: SaveUserRequest = {
      ...form,
      Id: isNew ? undefined : form.Id,
      PasswordBasedOn: useCustomPassword ? 0 : isNew ? 2 : 1,
      NewPassword: useCustomPassword ? encryptPassword(newPassword) : undefined,
      ConfirmPassword: useCustomPassword ? encryptPassword(confirmPassword) : undefined,
    };

    setSaving(true);
    const response = await userService.saveUser(payload);
    setSaving(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể cập nhật tài khoản.');
      return;
    }

    if (isNew && response.Data?.Id) {
      Alert.alert('Thành công', response.Message || 'Tạo tài khoản thành công.', [
        { text: 'OK', onPress: () => router.replace(getManageDetailRoute('user', response.Data!.Id)) },
      ]);
      return;
    }

    Alert.alert('Thành công', response.Message || 'Cập nhật tài khoản thành công.');
  };

  const handleResetPassword = async () => {
    if (!form.Id) return;
    const response = await userService.resetPassword(form.Id);
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  const handleLockToggle = async (value: boolean) => {
    if (!form.Id) {
      setForm((prev) => ({ ...prev, IsLock: value }));
      return;
    }

    const response = value
      ? await userService.lockUsers([form.Id])
      : await userService.unlockUsers([form.Id]);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể cập nhật trạng thái khóa.');
      return;
    }

    setForm((prev) => ({ ...prev, IsLock: value }));
  };

  const handleDelete = async () => {
    if (!form.Id) return;
    const response = await userService.deleteUser(form.Id);
    setShowDelete(false);

    if (response.IsError) {
      Alert.alert('Lỗi', response.Message || 'Không thể xóa tài khoản.');
      return;
    }

    Alert.alert('Thành công', response.Message || 'Đã xóa tài khoản.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải người dùng..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo người dùng' : 'Chi tiết người dùng'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.formCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField
            label="Tên đăng nhập"
            value={form.UserName}
            onChangeText={updateField('UserName')}
            leftIcon={<Ionicons name="person-outline" size={18} color={C.textMuted} />}
          />
          <FormField
            label="Họ và tên"
            value={form.FullName ?? ''}
            onChangeText={updateField('FullName')}
            leftIcon={<Ionicons name="id-card-outline" size={18} color={C.textMuted} />}
          />
          <FormField
            label="Email"
            value={form.Email ?? ''}
            onChangeText={updateField('Email')}
            autoCapitalize="none"
            keyboardType="email-address"
            leftIcon={<Ionicons name="mail-outline" size={18} color={C.textMuted} />}
          />
          <FormField
            label="Số điện thoại"
            value={form.PhoneNumber ?? ''}
            onChangeText={updateField('PhoneNumber')}
            keyboardType="phone-pad"
            leftIcon={<Ionicons name="call-outline" size={18} color={C.textMuted} />}
          />
          <FormField
            label="Địa chỉ"
            value={form.Address ?? ''}
            onChangeText={updateField('Address')}
            leftIcon={<Ionicons name="location-outline" size={18} color={C.textMuted} />}
          />
        </View>

        <View style={[styles.formCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Trạng thái tài khoản</Text>
          <AppCheckboxField label="Thuộc nhóm quản trị" checked={!!form.IsAdmin} onChange={updateBool('IsAdmin')} />
          <AppCheckboxField label="Đang kích hoạt" checked={!!form.IsActive} onChange={updateBool('IsActive')} />
          <AppCheckboxField label="Tài khoản đang khóa" checked={!!form.IsLock} onChange={handleLockToggle} />
        </View>

        <View style={[styles.formCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Mật khẩu</Text>
          <AppCheckboxField
            label={isNew ? 'Dùng mật khẩu tùy chỉnh' : 'Đổi sang mật khẩu tùy chỉnh'}
            checked={useCustomPassword}
            onChange={setUseCustomPassword}
          />
          {useCustomPassword ? (
            <>
              <FormField
                label="Mật khẩu"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                leftIcon={<Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />}
              />
              <FormField
                label="Xác nhận mật khẩu"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                leftIcon={<Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />}
              />
            </>
          ) : (
            <Text style={[styles.helperText, { color: C.textMuted }]}>
              {isNew
                ? 'Nếu không bật, hệ thống sẽ dùng mật khẩu mặc định Abc@#123.'
                : 'Nếu không bật, mật khẩu hiện tại sẽ được giữ nguyên.'}
            </Text>
          )}
        </View>

        <View style={styles.actions}>
          <Button label={isNew ? 'Tạo tài khoản' : 'Lưu thay đổi'} onPress={handleSave} loading={saving} fullWidth />
          {!isNew ? <Button label="Reset mật khẩu" onPress={handleResetPassword} variant="secondary" fullWidth /> : null}
          {!isNew ? <Button label="Xóa tài khoản" onPress={() => setShowDelete(true)} variant="danger" fullWidth /> : null}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDelete}
        title="Xóa tài khoản?"
        message="Hành động này không thể hoàn tác."
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        danger
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  formCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  actions: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  helperText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});

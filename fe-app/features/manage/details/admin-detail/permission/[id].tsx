import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { FormField } from '@/components/form/FormField';
import { AppCheckboxField, AppSelectionList } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysFunction } from '@/models/function';
import type { SysPermission } from '@/models/permission';
import type { SysUser } from '@/models/user';
import { functionService } from '@/services/function.service';
import { permissionFunctionService } from '@/services/permission-function.service';
import { permissionService } from '@/services/permission.service';
import { userPermissionService } from '@/services/user-permission.service';
import { userService } from '@/services/user.service';
import { getManageDetailRoute } from '@/utils/app-routes';

export default function AdminPermissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [form, setForm] = useState<Partial<SysPermission>>({
    Code: '',
    Name: '',
    Description: '',
    IsActive: true,
  });
  const [functions, setFunctions] = useState<SysFunction[]>([]);
  const [users, setUsers] = useState<SysUser[]>([]);

  const functionOptions = useMemo(
    () => functions.map((item) => ({
      key: item.Id,
      title: item.Name || item.Code || 'Function',
      subtitle: item.Code || undefined,
      selected: !!item.IsChecked,
    })),
    [functions]
  );
  const userOptions = useMemo(
    () => users.map((item) => ({
      key: item.Id,
      title: item.FullName || item.UserName || 'Người dùng',
      subtitle: item.UserName || item.Email || undefined,
      selected: !!item.IsChecked,
    })),
    [users]
  );

  const loadAssignments = useCallback(async (permissionId: string) => {
    setAssignLoading(true);
    const [functionRes, userRes] = await Promise.all([
      functionService.getFunctions({ PermissionId: permissionId, Skip: 0, Take: 9999 }),
      userService.getUsers({ PermissionId: permissionId, Skip: 0, Take: 9999 }),
    ]);

    if (!functionRes.IsError && functionRes.Data) setFunctions(functionRes.Data);
    if (!userRes.IsError && userRes.Data) setUsers(userRes.Data);

    setAssignLoading(false);
  }, []);

  useEffect(() => {
    const load = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await permissionService.getPermissionById(id);
      if (!response.IsError && response.Data) {
        setForm(response.Data);
        await loadAssignments(id);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải quyền.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew, loadAssignments]);

  const updateField = (key: keyof SysPermission) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const savePermission = async () => {
    if (!form.Code?.trim() || !form.Name?.trim()) {
      Alert.alert('Lỗi', 'Code và tên quyền là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await permissionService.createPermission(form)
      : await permissionService.updatePermission({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu quyền.');
      return;
    }

    if (isNew) {
      router.replace(getManageDetailRoute('permission', response.Data.Id));
      return;
    }

    setForm(response.Data);
    Alert.alert('Thành công', response.Message || 'Lưu quyền thành công.');
  };

  const saveFunctions = async () => {
    if (isNew || !id) return;
    const response = await permissionFunctionService.saveByPermission(
      id,
      functions.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  const saveUsers = async () => {
    if (isNew || !id) return;
    const response = await userPermissionService.saveByPermission(
      id,
      users.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải quyền..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo quyền' : 'Chi tiết quyền'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên quyền" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <AppCheckboxField label="Kich hoat" checked={!!form.IsActive} onChange={(value) => setForm((prev) => ({ ...prev, IsActive: value }))} />
          <Button label="Lưu quyền" onPress={savePermission} loading={saving} fullWidth />
        </View>

        {!isNew ? (
          <>
            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Function của quyền</Text>
                <Button label="Lưu function" onPress={saveFunctions} size="sm" />
              </View>
              {assignLoading ? (
                <LoadingView message="Đang tải function..." />
              ) : (
                <AppSelectionList
                  options={functionOptions}
                  onToggle={(key) => setFunctions((prev) => prev.map((fn) => (
                    fn.Id === key ? { ...fn, IsChecked: !fn.IsChecked } : fn
                  )))}
                />
              )}
            </View>

            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Người dùng có quyền</Text>
                <Button label="Lưu người dùng" onPress={saveUsers} size="sm" />
              </View>
              {assignLoading ? (
                <LoadingView message="Đang tải người dùng..." />
              ) : (
                <AppSelectionList
                  options={userOptions}
                  onToggle={(key) => setUsers((prev) => prev.map((user) => (
                    user.Id === key ? { ...user, IsChecked: !user.IsChecked } : user
                  )))}
                />
              )}
            </View>
          </>
        ) : null}
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
});

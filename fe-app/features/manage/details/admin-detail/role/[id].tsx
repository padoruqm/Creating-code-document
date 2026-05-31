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
import type { SysRole } from '@/models/role';
import type { SysMenu } from '@/models/system';
import type { SysUser } from '@/models/user';
import { menuService } from '@/services/menu.service';
import { roleMenuService } from '@/services/role-menu.service';
import { roleService } from '@/services/role.service';
import { userRoleService } from '@/services/user-role.service';
import { userService } from '@/services/user.service';
import { getManageDetailRoute } from '@/utils/app-routes';

type FlatMenuItem = SysMenu & { Level: number };

function flattenMenus(items: SysMenu[], level = 0): FlatMenuItem[] {
  return items.flatMap((item) => [
    { ...item, Level: level },
    ...flattenMenus(item.InverseParent ?? [], level + 1),
  ]);
}

function collectCheckedMenuIds(items: SysMenu[]): string[] {
  return items.flatMap((item) => [
    ...(item.IsChecked ? [item.Id] : []),
    ...collectCheckedMenuIds(item.InverseParent ?? []),
  ]);
}

function markSubtree(node: SysMenu, checked: boolean): SysMenu {
  return {
    ...node,
    IsChecked: checked,
    InverseParent: (node.InverseParent ?? []).map((child) => markSubtree(child, checked)),
  };
}

function toggleMenuTree(nodes: SysMenu[], targetId: string, checked: boolean): SysMenu[] {
  return nodes.map((node) => {
    let current = node.Id === targetId
      ? markSubtree(node, checked)
      : {
          ...node,
          InverseParent: toggleMenuTree(node.InverseParent ?? [], targetId, checked),
        };

    if ((current.InverseParent ?? []).length > 0) {
      current = {
        ...current,
        IsChecked: current.InverseParent!.every((child) => !!child.IsChecked),
      };
    }

    return current;
  });
}

export default function AdminRoleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [form, setForm] = useState<Partial<SysRole>>({
    Code: '',
    Name: '',
    Description: '',
    IsActive: true,
  });
  const [menuTree, setMenuTree] = useState<SysMenu[]>([]);
  const [users, setUsers] = useState<SysUser[]>([]);

  const flatMenus = useMemo(() => flattenMenus(menuTree), [menuTree]);
  const menuOptions = useMemo(
    () => flatMenus.map((item) => ({
      key: item.Id,
      title: item.Name || item.Code || 'Menu',
      subtitle: item.Route || item.Code || undefined,
      selected: !!item.IsChecked,
      level: item.Level,
    })),
    [flatMenus]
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

  const loadAssignments = useCallback(async (roleId: string) => {
    setAssignLoading(true);
    const [menuRes, userRes] = await Promise.all([
      menuService.getMenuTree(roleId),
      userService.getUsers({ RoleId: roleId, Skip: 0, Take: 9999 }),
    ]);

    if (!menuRes.IsError && menuRes.Data) {
      setMenuTree(menuRes.Data);
    }

    if (!userRes.IsError && userRes.Data) {
      setUsers(userRes.Data);
    }

    setAssignLoading(false);
  }, []);

  useEffect(() => {
    const load = async () => {
      if (isNew) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await roleService.getRoleById(id);
      if (!response.IsError && response.Data) {
        setForm(response.Data);
        await loadAssignments(id);
      } else {
        Alert.alert('Lỗi', response.Message || 'Không thể tải vai trò.');
      }
      setLoading(false);
    };

    load();
  }, [id, isNew, loadAssignments]);

  const updateField = (key: keyof SysRole) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const saveRole = async () => {
    if (!form.Code?.trim() || !form.Name?.trim()) {
      Alert.alert('Lỗi', 'Code và tên vai trò là bắt buộc.');
      return;
    }

    setSaving(true);
    const response = isNew
      ? await roleService.createRole(form)
      : await roleService.updateRole({ ...form, Id: id });
    setSaving(false);

    if (response.IsError || !response.Data) {
      Alert.alert('Lỗi', response.Message || 'Không thể lưu vai trò.');
      return;
    }

    const nextId = response.Data.Id;
    setForm(response.Data);

    if (isNew) {
      router.replace(getManageDetailRoute('role', nextId));
      return;
    }

    Alert.alert('Thành công', response.Message || 'Lưu vai trò thành công.');
  };

  const saveMenus = async () => {
    if (isNew || !id) return;
    const response = await roleMenuService.saveByRole(id, [...new Set(collectCheckedMenuIds(menuTree))]);
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  const saveUsers = async () => {
    if (isNew || !id) return;
    const response = await userRoleService.saveByRole(
      id,
      users.filter((item) => item.IsChecked).map((item) => item.Id)
    );
    Alert.alert(response.IsError ? 'Lỗi' : 'Thành công', response.Message);
  };

  if (loading) {
    return <AppScreen><LoadingView message="Đang tải vai trò..." /></AppScreen>;
  }

  return (
    <AppScreen>
      <AppHeader title={isNew ? 'Tạo vai trò' : 'Chi tiết vai trò'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <FormField label="Code" value={form.Code ?? ''} onChangeText={updateField('Code')} />
          <FormField label="Tên vai trò" value={form.Name ?? ''} onChangeText={updateField('Name')} />
          <FormField
            label="Mô tả"
            value={form.Description ?? ''}
            onChangeText={updateField('Description')}
            multiline
            style={{ minHeight: 88, textAlignVertical: 'top' }}
          />
          <AppCheckboxField label="Kich hoat" checked={!!form.IsActive} onChange={(value) => setForm((prev) => ({ ...prev, IsActive: value }))} />
          <Button label="Lưu vai trò" onPress={saveRole} loading={saving} fullWidth />
        </View>

        {!isNew ? (
          <>
            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Menu của vai trò</Text>
                <Button label="Lưu menu" onPress={saveMenus} size="sm" />
              </View>
              {assignLoading ? (
                <LoadingView message="Đang tải menu..." />
              ) : (
                <AppSelectionList
                  options={menuOptions}
                  onToggle={(key) => setMenuTree((prev) => toggleMenuTree(prev, key, !flatMenus.find((item) => item.Id === key)?.IsChecked))}
                  helperText="Chon menu theo cấu trúc phân cấp."
                />
              )}
            </View>

            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Người dùng thuộc vai trò</Text>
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
